import { expect, test } from "@playwright/test";
import { apiRequest, fixtures, login, expectHome } from "../helpers";
import { FINANCIAL, financialPage } from "../financial-helpers";
test.beforeEach(() => fixtures());
test("gerencia conta, edição e desativação sem excluir histórico", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await financialPage(page, "/accounts");
  await page.getByRole("button", { name: "Nova conta", exact: true }).click();
  await page.getByLabel("Nome da conta").fill("Banco da empresa");
  await page.getByLabel("Tipo", { exact: true }).selectOption("digital");
  await page.getByRole("button", { name: "Salvar conta" }).click();
  await expect(
    page.getByRole("cell", { name: "Banco da empresa", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Editar Banco da empresa" }).click();
  await page.getByLabel("Nome da conta").fill("Conta renomeada");
  await page.getByRole("button", { name: "Salvar conta" }).click();
  await expect(
    page.getByRole("cell", { name: "Conta renomeada", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Desativar Conta renomeada" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Confirmar desativar" }).click();
  await expect(
    page.getByRole("cell", { name: "Inativa", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Estado da conta").selectOption("inactive");
  await expect(
    page.getByRole("cell", { name: "Conta renomeada", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reativar Conta renomeada" }).click();
  await page.getByRole("button", { name: "Confirmar reativar" }).click();
  await expect(
    page.getByText("Nenhum registro encontrado para esta consulta."),
  ).toBeVisible();
  const data = await (
    await apiRequest(page.context(), FINANCIAL + "/financial-accounts")
  ).json();
  expect(data.data).toHaveLength(1);
  expect(data.data[0].status).toBe("active");
  expect(data.data[0]).not.toHaveProperty("balance");
});
test("inicializa, cria, renomeia e reorganiza categorias preservando UUID", async ({
  page,
}) => {
  await login(page);
  await expectHome(page);
  await financialPage(page, "/categories");
  await page
    .getByRole("button", { name: "Adicionar categorias iniciais" })
    .click();
  await expect(
    page.getByRole("cell", { name: "Receitas", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Nova categoria", exact: true })
    .click();
  await page.getByLabel("Nome da categoria").fill("Consultoria");
  await page.getByLabel("Natureza", { exact: true }).selectOption("income");
  await page
    .getByLabel("Categoria superior")
    .selectOption({ label: "Receitas" });
  await page.getByRole("button", { name: "Salvar categoria" }).click();
  await expect(
    page.getByRole("cell", { name: "Receitas / Consultoria", exact: true }),
  ).toBeVisible();
  const initial = await (
    await apiRequest(
      page.context(),
      FINANCIAL + "/financial-categories?filter[status]=all",
    )
  ).json();
  const id = initial.data.find(
    (c: { name: string }) => c.name === "Consultoria",
  ).public_id;
  await page.getByRole("button", { name: "Editar Consultoria" }).click();
  await page.getByLabel("Nome da categoria").fill("Serviços");
  await page.getByLabel("Categoria superior").selectOption("");
  await page.getByRole("button", { name: "Salvar categoria" }).click();
  await expect(
    page.getByRole("cell", { name: "Serviços", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Desativar Serviços" }).click();
  await page.getByRole("button", { name: "Confirmar desativar" }).click();
  await expect(
    page
      .getByRole("row")
      .filter({
        has: page.getByRole("cell", { name: "Serviços", exact: true }),
      }),
  ).toContainText("Inativa");
  const updated = await (
    await apiRequest(page.context(), FINANCIAL + "/financial-categories/" + id)
  ).json();
  expect(updated.data.name).toBe("Serviços");
  expect(updated.data.parent_public_id).toBeNull();
  expect(updated.data.status).toBe("inactive");
});
