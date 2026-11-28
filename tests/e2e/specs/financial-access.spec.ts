import { expect, test } from "@playwright/test";

import {
  FINANCIAL,
  FINANCIAL_UI,
  financialPage,
  seedFinancial,
} from "../financial-helpers";
import { apiRequest, expectHome, fixtures, login, ORG_B } from "../helpers";
test.beforeEach(() => fixtures());
for (const role of ["owner", "admin", "member", "viewer"]) {
  test(
    role + " respeita leitura e escrita financeira sem transportar empresa",
    async ({ page }) => {
      await login(page, role);
      await expectHome(page);
      await financialPage(page, "/accounts");
      await expect(
        page.getByRole("heading", { name: "Contas financeiras" }),
      ).toBeVisible();
      const button = page.getByRole("button", {
        name: "Nova conta",
        exact: true,
      });
      if (role === "viewer") await expect(button).toHaveCount(0);
      else await expect(button).toBeVisible();
      const write = await apiRequest(
        page.context(),
        FINANCIAL + "/financial-accounts",
        "POST",
        { name: "Conta " + role, type: "cash" },
      );
      expect(write.status()).toBe(role === "viewer" ? 403 : 201);
      expect(
        (
          await apiRequest(
            page.context(),
            "/api/v1/organizations/" + ORG_B + "/financial-accounts",
          )
        ).status(),
      ).toBe(403);
      expect(
        (await apiRequest(page.context(), "/api/v1/auth/me")).status(),
      ).toBe(200);
      await financialPage(page, "/events/new");
      if (role === "viewer") {
        await expect(
          page.getByText(
            "Seu papel permite consultar, mas não registrar eventos.",
          ),
        ).toBeVisible();
        await expect(
          page.getByRole("button", { name: "Salvar evento" }),
        ).toHaveCount(0);
      }
    },
  );
}
test("consultor alterna dados e permissões e revogação remove dados privados", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await seedFinancial(page);
  await apiRequest(page.context(), "/api/v1/auth/logout", "POST");
  await login(page, "consultant");
  await page.getByRole("button", { name: "Acessar Empresa Alfa" }).click();
  await expectHome(page);
  const beta = "/api/v1/organizations/" + ORG_B;
  expect(
    (
      await apiRequest(page.context(), beta + "/financial-accounts", "POST", {
        name: "Exclusiva Beta",
        type: "bank",
      })
    ).status(),
  ).toBe(201);
  await financialPage(page, "/accounts");
  await expect(
    page.getByRole("button", { name: "Nova conta", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("cell", { name: "Exclusiva Beta", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Minha conta", exact: true }).click();
  await page
    .getByRole("button", { name: "Trocar empresa", exact: true })
    .click();
  await page.getByRole("button", { name: "Acessar Empresa Beta" }).click();
  await expectHome(page);
  await page.goto("/app/organizations/" + ORG_B + "/financial/accounts");
  await expect(
    page.getByRole("cell", { name: "Exclusiva Beta", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Nova conta", exact: true }),
  ).toBeVisible();
  await page.goto(FINANCIAL_UI + "/events");
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toBeVisible();
  fixtures("revoke");
  await page.reload();
  await expect(
    page.getByText("Ambiente indisponível", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toHaveCount(0);
});
test("logout e expiração removem registros financeiros da interface", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await seedFinancial(page);
  await financialPage(page, "/events");
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Minha conta", exact: true }).click();
  await page
    .getByRole("button", { name: "Sair da aplicação", exact: true })
    .click();
  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toHaveCount(0);
  await login(page);
  await expectHome(page);
  await financialPage(page, "/events");
  fixtures("expire");
  await page.reload();
  await expect(page).toHaveURL(/\/login/);
  await expect(
    page.getByRole("link", { name: "Evento income", exact: true }),
  ).toHaveCount(0);
});
test("histórico bloqueado não oferece formulário de edição", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  const { events } = await seedFinancial(page);
  fixtures("lock");
  await financialPage(page, "/events/" + events[0].public_id + "/edit");
  await expect(
    page.getByText(
      "Este registro possui histórico protegido e não pode ser editado diretamente.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Salvar evento" })).toHaveCount(
    0,
  );
});

test("recurso ausente apresenta erro estável sem expor dados ou reiniciar contexto", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await financialPage(page, "/events/90000000-0000-4000-8000-000000000000");
  await expect(
    page.getByText("O recurso solicitado não foi encontrado.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Recarregar dados" }),
  ).toBeVisible();
});
