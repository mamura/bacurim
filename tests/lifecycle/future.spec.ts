import { expect, test } from "@playwright/test";

import {
  A,
  auth,
  create,
  prefix,
  request,
  resetFixtures,
  seed,
} from "./helpers";
test.beforeEach(() => resetFixtures());
test("parcelamento mensal e mudança controlada preservam parcelas realizadas", async ({
  page,
  context,
}) => {
  await auth(context);
  const { event, account } = await seed(context);
  await page.goto(
    "/app/organizations/" + A + "/financial/events/" + event.public_id,
  );
  await page.getByLabel("Quantidade de parcelas").fill("3");
  await page.getByLabel("Primeiro vencimento").fill("2028-01-31");
  await page
    .getByRole("button", { name: "Distribuir mensalmente", exact: true })
    .click();
  await expect(page.getByLabel("Valor da parcela 3")).toHaveValue("33.34");
  await expect(page.getByLabel("Vencimento da parcela 2")).toHaveValue(
    "2028-02-29",
  );
  await page
    .getByRole("button", { name: "Salvar parcelamento", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Confirmar salvar parcelamento", exact: true })
    .click();
  await expect(page).toHaveURL(/\/installments\//);
  await expect(
    page.getByRole("heading", { name: "Parcela 3", exact: true }),
  ).toBeVisible();
  const id = page.url().split("/").pop()!;
  const schedule = (
    await (
      await request(context, prefix() + "/installment-schedules/" + id)
    ).json()
  ).data;
  expect(schedule.parts).toHaveLength(3);
  const c = (
    await (
      await request(
        context,
        prefix() +
          "/financial-commitments/" +
          schedule.parts[0].commitment_public_id,
      )
    ).json()
  ).data;
  await create(context, "/financial-commitments/" + c.public_id + "/receipts", {
    account_public_id: account.public_id,
    amount: "10.00",
    effective_date: "2026-12-09",
    version: c.version,
  });
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Ajustar parcela 1", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Ajustar parcela 2", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Valor válido").fill("35.00");
  await dialog.getByLabel("Motivo").fill("Renegociação elegível");
  await dialog
    .getByRole("button", { name: "Confirmar ajustar parcela 2", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  const updated = (
    await (
      await request(context, prefix() + "/installment-schedules/" + id)
    ).json()
  ).data;
  expect(updated.parts[1].valid_amount).toBe("35.00");
  expect(updated.parts[1].original_amount).toBe("33.33");
});
test("regra recorrente materializa ocorrências, muda corte e termina sem apagar fatos", async ({
  page,
  context,
}) => {
  await auth(context);
  const { category } = await seed(context);
  await page.goto("/app/organizations/" + A + "/financial/recurrences");
  await page
    .getByRole("button", { name: "Criar recorrência", exact: true })
    .click();
  let dialog = page.getByRole("dialog");
  await dialog.getByLabel("Descrição").fill("Mensalidade recorrente");
  await dialog.getByLabel("Valor por ocorrência (BRL)").fill("25.00");
  await dialog
    .getByLabel("Categoria e natureza")
    .selectOption(category.public_id);
  await dialog.getByLabel("Início da regra").fill("2026-12-09");
  await dialog
    .getByRole("button", { name: "Confirmar criar recorrência", exact: true })
    .click();
  await expect(page).toHaveURL(/\/recurrences\//);
  await expect(
    page.getByRole("heading", { name: "Mensalidade recorrente", exact: true }),
  ).toBeVisible();
  const id = page.url().split("/").pop()!;
  const before = (
    await (await request(context, prefix() + "/recurrences/" + id)).json()
  ).data;
  expect(before.occurrences.length).toBeGreaterThan(0);
  await page
    .getByRole("button", { name: "Alterar atuais e futuras", exact: true })
    .click();
  dialog = page.getByRole("dialog");
  await dialog.getByLabel("Valor por ocorrência (BRL)").fill("30.00");
  await dialog.getByLabel("Alterar a partir de (inclusive)").fill("2026-12-09");
  await dialog
    .getByLabel("Motivo da alteração")
    .fill("Atualização do contrato");
  await dialog
    .getByRole("button", {
      name: "Confirmar alterar atuais e futuras",
      exact: true,
    })
    .click();
  await expect(dialog).not.toBeVisible();
  await page
    .getByRole("button", { name: "Encerrar recorrência", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", {
      name: "Confirmar encerrar recorrência",
      exact: true,
    })
    .click();
  await expect(
    page.getByText(/Regra encerrada\. As ocorrências/),
  ).toBeVisible();
  const after = (
    await (await request(context, prefix() + "/recurrences/" + id)).json()
  ).data;
  expect(after.status).toBe("terminated");
  expect(after.occurrences).toHaveLength(before.occurrences.length);
  expect(after.template.amount).toBe("30.00");
});

test("recorrências respeitam leitura por viewer e isolamento de empresa", async ({
  browser,
}) => {
  const owner = await browser.newContext();
  await auth(owner);
  const { category } = await seed(owner);
  const rule = await create(owner, "/recurrences", {
    starts_on: "2026-12-09",
    frequency: "monthly",
    interval: 1,
    template: {
      description: "Regra protegida",
      nature: "income",
      amount: "10.00",
      category_public_id: category.public_id,
      due_days: 0,
    },
  });
  const consultant = await browser.newContext();
  await auth(consultant, "consultant");
  expect(
    (
      await request(consultant, prefix() + "/recurrences/" + rule.public_id)
    ).status(),
  ).toBe(200);
  expect(
    (
      await request(
        consultant,
        prefix("10000000-0000-4000-8000-000000000002") +
          "/recurrences/" +
          rule.public_id,
      )
    ).status(),
  ).toBe(404);
  const page = await consultant.newPage();
  await page.goto(
    "/app/organizations/" + A + "/financial/recurrences/" + rule.public_id,
  );
  await expect(
    page.getByRole("heading", { name: "Regra protegida", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Encerrar recorrência", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Alterar atuais e futuras", exact: true }),
  ).toHaveCount(0);
  await owner.close();
  await consultant.close();
});
