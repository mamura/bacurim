import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  A,
  auth,
  B,
  create,
  prefix,
  request,
  resetFixtures,
  seed,
} from "./helpers";
test.beforeEach(() => resetFixtures());
test("resultado zero por competência e caixa realizado conciliam sem inflar transferências", async ({
  page,
  context,
}) => {
  await auth(context);
  const income = await seed(context);
  const expense = await seed(context, "expense");
  for (const item of [income, expense])
    await create(
      context,
      "/financial-accounts/" + item.account.public_id + "/opening-balance",
      {
        amount: "100.00",
        direction: "in",
        effective_date: "2026-11-01",
        reason: "Abertura sintética",
      },
    );
  await create(
    context,
    "/financial-commitments/" + income.commitment.public_id + "/receipts",
    {
      account_public_id: income.account.public_id,
      amount: "40.00",
      effective_date: "2026-12-09",
      version: 1,
    },
  );
  await create(
    context,
    "/financial-commitments/" + expense.commitment.public_id + "/payments",
    {
      account_public_id: expense.account.public_id,
      amount: "20.00",
      effective_date: "2026-12-09",
      version: 1,
    },
  );
  await create(context, "/financial-transfers", {
    source_account_public_id: income.account.public_id,
    destination_account_public_id: expense.account.public_id,
    amount: "10.00",
    effective_date: "2026-12-09",
  });
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/reports/result?from=2026-11-01&through=2026-11-30",
  );
  await expect(
    page.getByRole("group", { name: "Receitas", exact: true }),
  ).toContainText("100,00");
  await expect(
    page.getByRole("group", { name: "Despesas", exact: true }),
  ).toContainText("100,00");
  await expect(
    page.getByRole("group", { name: "Resultado econômico", exact: true }),
  ).toContainText("0,00");
  await expect(
    page.getByRole("table", {
      name: "Composição do resultado por categoria — alternativa tabular",
    }),
  ).toBeVisible();
  await page
    .getByRole("listitem")
    .filter({ hasText: income.event.description })
    .getByRole("link", { name: "Consultar origem", exact: true })
    .click();
  await page
    .getByRole("link", {
      name: "Voltar à composição com os filtros anteriores",
    })
    .click();
  await expect(page).toHaveURL(/from=2026-11-01/);
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/reports/cash?from=2026-12-01&through=2026-12-31",
  );
  await expect(
    page.getByRole("group", { name: "Entradas externas", exact: true }),
  ).toContainText("40,00");
  await expect(
    page.getByRole("group", { name: "Saídas externas", exact: true }),
  ).toContainText("20,00");
  await expect(
    page.getByRole("group", { name: "Saldo final", exact: true }),
  ).toContainText("220,00");
  const result = (
    await (
      await request(
        context,
        prefix() +
          "/reports/financial-result?from=2026-11-01&through=2026-11-30",
      )
    ).json()
  ).data;
  expect(result.result).toBe("0.00");
  const cash = (
    await (
      await request(
        context,
        prefix() + "/reports/cash-flow?from=2026-12-01&through=2026-12-31",
      )
    ).json()
  ).data;
  expect(cash.internal_inflows).toBe("10.00");
  expect(cash.internal_outflows).toBe("10.00");
  expect(cash.reconciled).toBe(true);
  await page.setViewportSize({ width: 390, height: 900 });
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
test("base ausente e abertura desconhecida não viram zero", async ({
  page,
  context,
}) => {
  await auth(context, "consultant");
  await page.goto(
    "/app/organizations/" +
      B +
      "/financial/reports/result?from=2026-11-01&through=2026-11-30",
  );
  await expect(
    page.getByRole("group", { name: "Resultado econômico", exact: true }),
  ).toContainText("Indisponível");
  await expect(
    page.getByRole("complementary", { name: "Qualidade de resultado" }),
  ).toContainText("Não há eventos econômicos");
  await page.goto(
    "/app/organizations/" +
      B +
      "/financial/reports/cash?from=2026-11-01&through=2026-11-30",
  );
  await expect(
    page.getByRole("group", { name: "Saldo final", exact: true }),
  ).toContainText("Indisponível");
  await expect(
    page.getByRole("complementary", { name: "Qualidade de caixa" }),
  ).toContainText("Não há contas financeiras");
  expect(
    (
      await request(context, prefix(B) + "/financial-accounts", "POST", {
        name: "Sem abertura",
        type: "cash",
      })
    ).status(),
  ).toBe(201);
  await page.reload();
  await expect(
    page.getByRole("complementary", { name: "Qualidade de caixa" }),
  ).toContainText("Uma ou mais contas não possuem abertura conhecida");
  await expect(
    page.getByRole("group", { name: "Saldo final", exact: true }),
  ).toContainText("Indisponível");
});
test("filtros de período pela interface usam contrato real e viewer consulta", async ({
  page,
  context,
}) => {
  await auth(context, "viewer");
  await page.goto("/app/organizations/" + A + "/financial/reports/result");
  await page.getByLabel("Início do período").fill("2026-11-01");
  await page.getByLabel("Fim do período").fill("2026-11-30");
  await page
    .getByRole("button", { name: "Consultar período", exact: true })
    .click();
  await expect(page).toHaveURL(/from=2026-11-01/);
  await expect(
    page.getByRole("group", { name: "Resultado econômico", exact: true }),
  ).toContainText("Indisponível");
});
