import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  A,
  API,
  auth,
  B,
  prefix,
  request,
  resetFixtures,
  seed,
} from "./helpers";
test.beforeEach(() => resetFixtures());
const labels: Record<string, string> = {
  description: "Descrição",
  nature: "Natureza (income / cost / expense)",
  amount: "Valor",
  competence_date: "Competência",
  due_date: "Vencimento",
  category_public_id: "Categoria",
};
test("CSV mapeia, corrige, revisa duplicata e recupera confirmação sem duplicar", async ({
  page,
  context,
}) => {
  await auth(context);
  const { category } = await seed(context);
  const csv =
    "description,nature,amount,competence_date,due_date,category_public_id\n" +
    "Importado unico,income,10.50,2026-12-09,2026-12-30," +
    category.public_id +
    "\n" +
    "Corrigir valor,income,invalido,2026-12-09,2026-12-30," +
    category.public_id +
    "\n" +
    "Importado unico,income,10.50,2026-12-09,2026-12-30," +
    category.public_id +
    "\n";
  await page.goto("/app/organizations/" + A + "/financial/imports");
  await page.getByLabel("Arquivo CSV ou XLSX").setInputFiles({
    name: "revisao.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  });
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  await expect(page).toHaveURL(/\/imports\//);
  for (const [field, label] of Object.entries(labels))
    await page
      .getByLabel("Coluna: " + label, { exact: true })
      .selectOption(field);
  await page
    .getByRole("button", {
      name: "Salvar mapeamento e recalcular prévia",
      exact: true,
    })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: "Confirmar salvar mapeamento e recalcular prévia",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Linha 3 — Com erros", exact: true }),
  )
    .toBeVisible()
    .catch(async () => {
      await expect(page.getByText(/Possível duplicata —/)).toBeVisible();
    });
  await page
    .getByRole("button", { name: "Corrigir linha 3", exact: true })
    .click();
  let dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: /^Valor/ }).fill("12.00");
  await dialog
    .getByRole("button", { name: "Confirmar corrigir linha 3", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await page
    .getByRole("button", { name: "Corrigir linha 4", exact: true })
    .click();
  dialog = page.getByRole("dialog");
  await dialog.getByLabel("Revisão da possível duplicata").selectOption("yes");
  await dialog
    .getByRole("button", { name: "Confirmar corrigir linha 4", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  const id = page.url().split("/").pop()!;
  const before = (
    await (
      await request(context, prefix() + "/economic-events?per_page=100")
    ).json()
  ).meta.total;
  let lost = true;
  const keys: string[] = [];
  await page.route(
    API + prefix() + "/imports/" + id + "/confirmation",
    async (route) => {
      keys.push(route.request().headers()["idempotency-key"]);
      if (lost) {
        lost = false;
        await route.fetch();
        await route.abort();
      } else await route.continue();
    },
  );
  await page
    .getByRole("button", { name: "Confirmar linhas elegíveis", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: "Confirmar confirmar linhas elegíveis",
      exact: true,
    })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Repetir a mesma operação" })
    .click();
  await expect(
    page.getByText(
      "Importação concluída: todas as linhas foram confirmadas pelo backend.",
    ),
  ).toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
  expect(
    (
      await (
        await request(context, prefix() + "/economic-events?per_page=100")
      ).json()
    ).meta.total - before,
  ).toBe(3);
  await expect(
    page.getByRole("link", {
      name: "Consultar lançamento criado da linha 2",
      exact: true,
    }),
  ).toBeVisible();
  const consult = await context.browser()!.newContext();
  await auth(consult, "consultant");
  expect((await request(consult, prefix(B) + "/imports/" + id)).status()).toBe(
    404,
  );
  expect((await request(consult, prefix() + "/imports/" + id)).status()).toBe(
    200,
  );
  await consult.close();
});
test("arquivo inválido e limite local são anunciados; upload vazio não cria lote", async ({
  page,
  context,
}) => {
  await auth(context);
  await page.goto("/app/organizations/" + A + "/financial/imports");
  await page.getByLabel("Arquivo CSV ou XLSX").setInputFiles({
    name: "grande.csv",
    mimeType: "text/csv",
    buffer: Buffer.alloc(512 * 1024 + 1, "a"),
  });
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Selecione CSV" }),
  ).toContainText("até 512 KiB");
  await page.getByLabel("Arquivo CSV ou XLSX").setInputFiles({
    name: "vazio.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(""),
  });
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Selecione CSV" }),
  ).toContainText("não vazio");
});
test("upload e revisão são acessíveis em celular", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await auth(context);
  const { category } = await seed(context);
  await page.goto("/app/organizations/" + A + "/financial/imports");
  await page.getByLabel("Arquivo CSV ou XLSX").setInputFiles({
    name: "mobile.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "description,nature,amount,competence_date,due_date,category_public_id\nMobile,income,1.00,2026-12-09,2026-12-30," +
        category.public_id,
    ),
  });
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "mobile.csv", exact: true }),
  ).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("XLSX recupera upload incerto com a mesma chave e rejeita fórmulas", async ({
  page,
  context,
}) => {
  await auth(context);
  await page.goto("/app/organizations/" + A + "/financial/imports");
  let first = true;
  const keys: string[] = [];
  await page.route(API + prefix() + "/imports", async (route) => {
    if (route.request().method() !== "POST") {
      await route.continue();
      return;
    }
    keys.push(route.request().headers()["idempotency-key"]);
    if (first) {
      first = false;
      await route.fetch();
      await route.abort();
    } else await route.continue();
  });
  await page
    .getByLabel("Arquivo CSV ou XLSX")
    .setInputFiles("tests/lifecycle/files/valid.xlsx");
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Reenviar o mesmo arquivo", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "valid.xlsx", exact: true }),
  ).toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
  await page.unroute(API + prefix() + "/imports");
  await page.goto("/app/organizations/" + A + "/financial/imports");
  await page
    .getByLabel("Arquivo CSV ou XLSX")
    .setInputFiles("tests/lifecycle/files/formula.xlsx");
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Arquivo inválido" }),
  ).toBeVisible();
});

test("correção exige escolha explícita de BRL para moeda não suportada", async ({
  page,
  context,
}) => {
  await auth(context);
  const { category } = await seed(context);
  await page.goto("/app/organizations/" + A + "/financial/imports");
  await page.getByLabel("Arquivo CSV ou XLSX").setInputFiles({
    name: "moeda.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "description,nature,amount,competence_date,due_date,category_public_id,currency\nMoeda externa,income,10.00,2026-12-09,2026-12-30," +
        category.public_id +
        ",USD",
    ),
  });
  await page
    .getByRole("button", { name: "Enviar para revisão", exact: true })
    .click();
  for (const [field, label] of Object.entries({ ...labels, currency: "Moeda" }))
    await page
      .getByLabel("Coluna: " + label, { exact: true })
      .selectOption(field);
  await page
    .getByRole("button", {
      name: "Salvar mapeamento e recalcular prévia",
      exact: true,
    })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: "Confirmar salvar mapeamento e recalcular prévia",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Corrigir linha 2", exact: true })
    .click();
  const dialog = page.getByRole("dialog"),
    currency = dialog.getByLabel("Moeda dos valores corrigidos (somente BRL)");
  await expect(currency).toHaveValue("");
  await dialog
    .getByRole("button", { name: "Confirmar corrigir linha 2", exact: true })
    .click();
  await expect(dialog).toBeVisible();
  await currency.selectOption("BRL");
  await dialog
    .getByRole("button", { name: "Confirmar corrigir linha 2", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  const id = page.url().split("/").pop()!;
  const row = (
    await (await request(context, prefix() + "/imports/" + id + "/rows")).json()
  ).data[0];
  expect(row.candidate.currency).toBe("BRL");
  expect(row.status).toBe("ready");
});
