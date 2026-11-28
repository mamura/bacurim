import { expect, test } from "@playwright/test";

import {
  FINANCIAL,
  FINANCIAL_UI,
  financialPage,
  seedFinancial,
} from "../financial-helpers";
import { apiRequest, expectHome, fixtures, login } from "../helpers";
test.beforeEach(() => fixtures());
for (const [nature, label, category] of [
  ["income", "receita", "Receitas"],
  ["cost", "custo", "Custos"],
  ["expense", "despesa", "Despesas"],
]) {
  test(
    "registra " + label + " com compromisso atômico e datas independentes",
    async ({ page }) => {
      await login(page);
      await expectHome(page);
      await seedFinancial(page);
      await financialPage(page, "/events/new?nature=" + nature);
      await page.getByLabel("Descrição", { exact: true }).fill("Novo " + label);
      await page
        .getByLabel("Valor (R$)", { exact: true })
        .fill("9007199254740993,99");
      await page
        .getByLabel("Data de competência", { exact: true })
        .fill("2026-09-10");
      await page
        .getByLabel("Data de vencimento", { exact: true })
        .fill("2027-01-20");
      await page
        .getByLabel("Categoria", { exact: true })
        .selectOption({ label: category });
      let writes = 0;
      page.on("request", (request) => {
        if (
          request.method() === "POST" &&
          request.url().endsWith("/economic-events")
        )
          writes++;
      });
      await page
        .getByRole("button", { name: "Salvar evento" })
        .click({ clickCount: 2 });
      await expect(
        page.getByRole("link", { name: "Novo " + label, exact: true }),
      ).toBeVisible();
      expect(writes).toBe(1);
      const listed = await (
        await apiRequest(page.context(), FINANCIAL + "/economic-events")
      ).json();
      const created = listed.data.find(
        (e: { description: string }) => e.description === "Novo " + label,
      );
      expect(created.amount).toBe("9007199254740993.99");
      expect(created.competence_date).toBe("2026-09-10");
      expect(created.commitments).toHaveLength(1);
      expect(created.commitments[0].due_date).toBe("2027-01-20");
      expect(created.commitments[0].nature).toBe(
        nature === "income" ? "receivable" : "payable",
      );
      expect(created.commitments[0].status).toBe("pending");
    },
  );
}
test("conflito preserva preenchimento e bloqueia sobrescrita até recarga", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  const { events } = await seedFinancial(page);
  const event = events[0];
  await financialPage(page, "/events/" + event.public_id + "/edit");
  await expect(page.getByLabel("Descrição")).toHaveValue(event.description);
  const changed = await apiRequest(
    page.context(),
    FINANCIAL + "/economic-events/" + event.public_id,
    "PATCH",
    { version: event.version, description: "Outra sessão" },
  );
  expect(changed.status()).toBe(200);
  await page.getByLabel("Descrição").fill("Minha alteração");
  await page.getByRole("button", { name: "Salvar evento" }).click();
  await expect(
    page
      .getByRole("form", { name: "Dados do evento econômico" })
      .getByRole("alert"),
  ).toContainText("outra sessão");
  await expect(page.getByLabel("Descrição")).toHaveValue("Minha alteração");
  await expect(
    page.getByRole("button", { name: "Salvar evento" }),
  ).toBeDisabled();
  await page.goto(FINANCIAL_UI + "/events/" + event.public_id + "/edit");
  await expect(page.getByLabel("Descrição")).toHaveValue("Outra sessão");
});
test("categorias inativas não são oferecidas para novos eventos e histórico edita descrição", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  const { categories, events } = await seedFinancial(page);
  const income = categories.find((c) => c.nature === "income")!;
  expect(
    (
      await apiRequest(
        page.context(),
        FINANCIAL + "/financial-categories/" + income.public_id,
        "PATCH",
        { version: income.version, status: "inactive" },
      )
    ).status(),
  ).toBe(200);
  await financialPage(page, "/events/new");
  await expect(page.getByLabel("Categoria", { exact: true })).not.toContainText(
    "Receitas",
  );
  await financialPage(page, "/events/" + events[0].public_id + "/edit");
  await expect(page.getByLabel("Categoria", { exact: true })).toContainText(
    "inativa",
  );
  await page.getByLabel("Descrição").fill("Histórico mantido");
  await page.getByRole("button", { name: "Salvar evento" }).click();
  await expect(
    page.getByRole("heading", { name: "Histórico mantido" }),
  ).toBeVisible();
});
