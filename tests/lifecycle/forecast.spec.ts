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
test("12 meses atravessam o ano e conciliam pendente parcial e caixa futuro", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account, commitment } = await seed(context);
  await create(
    context,
    "/financial-accounts/" + account.public_id + "/opening-balance",
    {
      amount: "100.00",
      direction: "in",
      effective_date: "2000-01-01",
      reason: "Base da projeção",
    },
  );
  const initial = (
    await (await request(context, prefix() + "/forecast")).json()
  ).data;
  expect(initial.months).toHaveLength(12);
  expect(initial.months[11].month).not.toBe(initial.months[0].month);
  await page.goto("/app/organizations/" + A + "/financial/forecast");
  await expect(
    page.getByRole("group", { name: "Posição inicial completa", exact: true }),
  ).toContainText("100,00");
  await expect(
    page.getByRole("group", { name: "Entradas previstas do mês", exact: true }),
  ).toContainText("100,00");
  const received = await create(
    context,
    "/financial-commitments/" + commitment.public_id + "/receipts",
    {
      account_public_id: account.public_id,
      amount: "40.00",
      effective_date: initial.reference_date,
      version: commitment.version,
    },
  );
  await create(
    context,
    "/financial-commitments/" + commitment.public_id + "/receipts",
    {
      account_public_id: account.public_id,
      amount: "10.00",
      effective_date: initial.months[1].from,
      version: received.commitment.version,
    },
  );
  await page
    .getByRole("button", { name: "Atualizar projeção", exact: true })
    .click();
  await expect(
    page.getByRole("group", { name: "Posição inicial completa", exact: true }),
  ).toContainText("140,00");
  await expect(
    page.getByRole("group", { name: "Entradas previstas do mês", exact: true }),
  ).toContainText("50,00");
  const after = (await (await request(context, prefix() + "/forecast")).json())
    .data;
  expect(after.months[0].expected_inflows).toBe("50.00");
  expect(after.months[0].closing_balance).toBe("190.00");
  expect(after.months[1].expected_inflows).toBe("10.00");
  expect(after.months[1].closing_balance).toBe("200.00");
  await page.getByLabel("Mês da projeção").selectOption(after.months[1].month);
  await expect(
    page
      .getByText("Movimento já registrado com data futura", { exact: false })
      .first(),
  ).toBeVisible();
  await expect(
    page
      .getByRole("table", {
        name: "Projeção mensal — alternativa tabular com origens",
      })
      .getByRole("row"),
  ).toHaveCount(13);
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
test("projeção incompleta por empresa não inventa saldo ou concede escrita a viewer", async ({
  page,
  context,
}) => {
  await auth(context, "consultant");
  await page.goto("/app/organizations/" + B + "/financial/forecast");
  await expect(
    page.getByRole("group", { name: "Posição inicial completa", exact: true }),
  ).toContainText("Indisponível");
  await expect(
    page.getByRole("complementary", {
      name: "Qualidade de projeção",
      exact: true,
    }),
  ).toContainText("Não há contas financeiras");
  await page.goto("/app/organizations/" + A + "/financial/forecast");
  await expect(
    page.getByRole("group", { name: "Posição inicial completa", exact: true }),
  ).toContainText("Indisponível");
  await expect(
    page.getByRole("button", { name: "Criar recorrência", exact: true }),
  ).toHaveCount(0);
});
test("fontes projetadas conciliam com o mês e cancelamento remove apenas a expectativa", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account, commitment } = await seed(context);
  const before = (await (await request(context, prefix() + "/forecast")).json())
    .data;
  const sources = (
    await (
      await request(
        context,
        prefix() + "/forecast/" + before.months[0].month + "/sources",
      )
    ).json()
  ).data;
  expect(
    sources.reduce(
      (sum: { value: bigint }, s: { pending_amount: string }) => ({
        value: sum.value + BigInt(s.pending_amount.replace(".", "")),
      }),
      { value: BigInt(0) },
    ).value,
  ).toBe(BigInt("10000"));
  await create(
    context,
    "/financial-commitments/" + commitment.public_id + "/cancellation",
    { version: commitment.version, reason: "Retirar expectativa cancelada" },
  );
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/forecast?month=" +
      before.months[0].month,
  );
  await expect(
    page.getByText("Nenhuma origem conhecida neste mês."),
  ).toBeVisible();
  const after = (await (await request(context, prefix() + "/forecast")).json())
    .data;
  expect(after.months[0].expected_inflows).toBe("0.00");
  expect(after.initial_balance).toBeNull();
  expect(account.public_id).toBeTruthy();
});
