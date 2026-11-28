import { expect, test } from "@playwright/test";

import { FINANCIAL, financialPage, seedFinancial } from "../financial-helpers";
import { apiRequest, expectHome, fixtures, login } from "../helpers";
test.beforeEach(() => fixtures());
test("filtros de competência e natureza permanecem na URL", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await seedFinancial(page);
  await financialPage(page, "/events");
  await page.getByLabel("Natureza do evento").selectOption("cost");
  await page.getByLabel("Competência de").fill("2026-10-01");
  await page.getByLabel("Competência até").fill("2026-10-31");
  await page.getByRole("button", { name: "Filtrar eventos" }).click();
  await expect(
    page.getByRole("link", { name: "Evento cost", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toHaveCount(0);
  expect(new URL(page.url()).searchParams.get("filter[nature]")).toBe("cost");
  await page.getByRole("link", { name: "Evento cost", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Evento cost" }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel("Natureza do evento")).toHaveValue("cost");
  await page.getByLabel("Competência de").fill("2027-01-01");
  await page.getByLabel("Competência até").fill("2027-12-31");
  await page.getByRole("button", { name: "Filtrar eventos" }).click();
  await expect(
    page.getByText("Nenhum registro encontrado para esta consulta."),
  ).toBeVisible();
});
test("múltiplos compromissos não duplicam valor econômico e preservam vínculos", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  const { events } = await seedFinancial(page);
  fixtures("split");
  const event = events[0];
  await financialPage(page, "/events/" + event.public_id);
  await expect(page.getByText("R$ 123,45", { exact: true })).toHaveCount(1);
  await expect(page.getByText("R$ 60,00", { exact: true })).toHaveCount(2);
  await expect(page.getByText("R$ 63,45", { exact: true })).toHaveCount(2);
  await expect(page.getByRole("cell", { name: /Vencido/ })).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "Pendente", exact: true }),
  ).toHaveCount(2);
  const related = await (
    await apiRequest(
      page.context(),
      FINANCIAL +
        "/economic-events/" +
        event.public_id +
        "/financial-commitments",
    )
  ).json();
  await financialPage(page, "/commitments/" + related.data[0].public_id);
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("15/10/2026", { exact: true })).toBeVisible();
  await financialPage(page, "/events/" + event.public_id + "/edit");
  await expect(page.getByLabel("Valor (R$)", { exact: true })).toBeDisabled();
  await expect(page.getByLabel("Data de vencimento")).toBeDisabled();
});
test("contas a receber e pagar fixam direção e distinguem custo de despesa", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await seedFinancial(page);
  await financialPage(page, "/receivables?filter%5Bnature%5D=payable");
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Evento cost", exact: true }),
  ).toHaveCount(0);
  await financialPage(page, "/payables");
  await expect(
    page.getByRole("link", { name: "Evento cost", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Evento expense", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Vencimento de").fill("2027-01-01");
  await page.getByRole("button", { name: "Filtrar compromissos" }).click();
  await expect(
    page.getByText("Nenhum registro encontrado para esta consulta."),
  ).toBeVisible();
});
test("paginação e ordenação reais mantêm os critérios", async ({ page }) => {
  await login(page);
  await expectHome(page);
  const { categories } = await seedFinancial(page);
  const category = categories.find((c) => c.nature === "income")!;
  for (let i = 0; i < 19; i++) {
    expect(
      (
        await apiRequest(
          page.context(),
          FINANCIAL + "/economic-events",
          "POST",
          {
            description: "Registro " + String(i).padStart(2, "0"),
            nature: "income",
            amount: "1.00",
            category_public_id: category.public_id,
            competence_date: "2026-10-15",
            commitment: { due_date: "2026-12-20" },
          },
        )
      ).status(),
    ).toBe(201);
  }
  await financialPage(page, "/events?sort=description");
  await expect(page.getByText("Página 1 de 2 · 22 registros")).toBeVisible();
  await page.getByRole("button", { name: "Próxima", exact: true }).click();
  await expect(page.getByText("Página 2 de 2 · 22 registros")).toBeVisible();
  expect(new URL(page.url()).searchParams.get("sort")).toBe("description");
  expect(new URL(page.url()).searchParams.get("page")).toBe("2");
});
