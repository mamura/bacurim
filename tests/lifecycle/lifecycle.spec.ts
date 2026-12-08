import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { resetFixtures } from "./helpers";
import { A, API, auth, create, login, prefix, request, seed } from "./helpers";

for (const nature of ["income", "expense"])
  test(
    "realização parcial, quitação, estorno e rastreabilidade: " + nature,
    async ({ page, context }) => {
      await auth(context);
      const { account, event, commitment } = await seed(context, nature);
      await page.goto(
        "/app/organizations/" +
          A +
          "/financial/commitments/" +
          commitment.public_id,
      );
      const action =
        nature === "income" ? "Registrar recebimento" : "Registrar pagamento";
      await page.getByRole("button", { name: action, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog
        .getByLabel(
          nature === "income" ? "Conta de crédito" : "Conta de débito",
        )
        .selectOption(account.public_id);
      await dialog.getByLabel("Valor (BRL, use ponto decimal)").fill("40.00");
      await dialog
        .getByRole("button", {
          name: "Confirmar " + action.toLowerCase(),
          exact: true,
        })
        .click();
      await expect(dialog).not.toBeVisible();
      await expect(
        page.getByText("Parcialmente realizado", { exact: true }),
      ).toBeVisible();
      await expect(page.getByText("Vencido", { exact: true })).toBeVisible();
      let c = (
        await (
          await request(
            context,
            prefix() + "/financial-commitments/" + commitment.public_id,
          )
        ).json()
      ).data;
      expect(c.pending_amount).toBe("60.00");
      await page.getByRole("button", { name: action, exact: true }).click();
      await dialog
        .getByLabel(
          nature === "income" ? "Conta de crédito" : "Conta de débito",
        )
        .selectOption(account.public_id);
      await dialog
        .getByRole("button", {
          name: "Confirmar " + action.toLowerCase(),
          exact: true,
        })
        .click();
      await expect(page.getByText("Quitado", { exact: true })).toBeVisible();
      await expect(
        page.getByText("Sem pendência ativa", { exact: true }),
      ).toBeVisible();
      const realizations = (
        await (
          await request(
            context,
            prefix() +
              "/financial-commitments/" +
              commitment.public_id +
              "/realizations",
          )
        ).json()
      ).data;
      expect(realizations).toHaveLength(2);
      expect(
        (
          await (
            await request(
              context,
              prefix() + "/economic-events/" + event.public_id,
            )
          ).json()
        ).data.competence_date,
      ).toBe("2026-11-01");
      await page.goto(
        "/app/organizations/" +
          A +
          "/financial/movements/" +
          realizations[0].movement_public_id,
      );
      await page
        .getByRole("button", { name: "Estornar movimento", exact: true })
        .click();
      await dialog
        .getByLabel("Motivo do estorno")
        .fill("Correção explícita de lançamento");
      await dialog
        .getByRole("button", {
          name: "Confirmar estornar movimento",
          exact: true,
        })
        .click();
      await expect(
        page.getByText("Realização estornada. O original foi preservado."),
      ).toBeVisible();
      c = (
        await (
          await request(
            context,
            prefix() + "/financial-commitments/" + commitment.public_id,
          )
        ).json()
      ).data;
      expect(c.status).toBe("partially_realized");
      expect(c.pending_amount).toBe(realizations[0].amount);
    },
  );

test("resposta perdida repete a mesma intenção uma única vez e conflito recarrega estado atual", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account, commitment } = await seed(context);
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/commitments/" +
      commitment.public_id,
  );
  const keys: string[] = [];
  let first = true;
  await page.route(
    API + "/api/v1/organizations/*/financial-commitments/*/receipts",
    async (route) => {
      keys.push(route.request().headers()["idempotency-key"]);
      if (first) {
        first = false;
        await route.fetch();
        await route.abort("failed");
      } else await route.continue();
    },
  );
  await page
    .getByRole("button", { name: "Registrar recebimento", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Conta de crédito").selectOption(account.public_id);
  await dialog.getByLabel("Valor (BRL, use ponto decimal)").fill("40.00");
  await dialog
    .getByRole("button", {
      name: "Confirmar registrar recebimento",
      exact: true,
    })
    .click();
  await expect(
    dialog.getByRole("button", { name: "Repetir a mesma operação" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Registrar recebimento", exact: true })
    .click();
  await expect(dialog.getByLabel("Valor (BRL, use ponto decimal)")).toHaveValue(
    "40.00",
  );
  await dialog
    .getByRole("button", { name: "Repetir a mesma operação" })
    .click();
  await expect(dialog).not.toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
  const rows = (
    await (
      await request(
        context,
        prefix() +
          "/financial-commitments/" +
          commitment.public_id +
          "/realizations",
      )
    ).json()
  ).data;
  expect(rows).toHaveLength(1);
  await page
    .getByRole("button", { name: "Registrar recebimento", exact: true })
    .click();
  await dialog.getByLabel("Conta de crédito").selectOption(account.public_id);
  const c = (
    await (
      await request(
        context,
        prefix() + "/financial-commitments/" + commitment.public_id,
      )
    ).json()
  ).data;
  await create(context, "/financial-commitments/" + c.public_id + "/receipts", {
    account_public_id: account.public_id,
    amount: "10.00",
    effective_date: "2026-12-08",
    version: c.version,
  });
  await dialog
    .getByRole("button", {
      name: "Confirmar registrar recebimento",
      exact: true,
    })
    .click();
  await expect(
    dialog.getByRole("button", { name: "Recarregar dados atuais" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Recarregar dados atuais" }).click();
  await expect(page.getByText(/Valor válido:.*Realizado:/)).toContainText(
    "50,00",
  );
});

test("ajuste e cancelamento preservam o realizado e auditam o motivo", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account, commitment, event } = await seed(context);
  await create(
    context,
    "/financial-commitments/" + commitment.public_id + "/receipts",
    {
      account_public_id: account.public_id,
      amount: "30.00",
      effective_date: "2026-12-08",
      version: commitment.version,
    },
  );
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/commitments/" +
      commitment.public_id,
  );
  await page
    .getByRole("button", { name: "Ajustar compromisso", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Novo valor válido (BRL, ponto decimal)")
    .fill("80.00");
  await dialog.getByLabel("Motivo do ajuste").fill("Renegociação do saldo");
  await dialog
    .getByRole("button", { name: "Confirmar ajustar compromisso", exact: true })
    .click();
  await expect(page.getByText(/Valor válido:.*Realizado:/)).toContainText(
    "80,00",
  );
  await page
    .getByRole("button", { name: "Cancelar compromisso", exact: true })
    .click();
  await dialog
    .getByLabel("Motivo do cancelamento")
    .fill("Encerrar somente expectativa");
  await dialog
    .getByRole("button", {
      name: "Confirmar cancelar compromisso",
      exact: true,
    })
    .click();
  await expect(page.getByText("Cancelado", { exact: true })).toBeVisible();
  const c = (
    await (
      await request(
        context,
        prefix() + "/financial-commitments/" + commitment.public_id,
      )
    ).json()
  ).data;
  expect(c.realized_amount).toBe("30.00");
  expect(c.pending_amount).toBe("0.00");
  expect(c.expected_amount).toBe("100.00");
  const e = (
    await (
      await request(context, prefix() + "/economic-events/" + event.public_id)
    ).json()
  ).data;
  expect(e.amount).toBe("100.00");
  expect(e.editable).toBe(false);
  await expect(page.getByText(/Encerrar somente expectativa/)).toBeVisible();
});

test("transferência tem duas pernas e não duplica no replay; abertura e saldo persistem", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account } = await seed(context);
  let transferKey = "";
  page.on("request", (r) => {
    if (
      r.method() === "POST" &&
      r.url() === API + prefix() + "/financial-transfers"
    )
      transferKey = r.headers()["idempotency-key"];
  });
  const other = await create(context, "/financial-accounts", {
    name: "Destino " + randomUUID(),
    type: "cash",
  });
  for (const a of [account, other])
    await create(
      context,
      "/financial-accounts/" + a.public_id + "/opening-balance",
      {
        amount: "100.00",
        direction: "in",
        effective_date: "2000-01-01",
        reason: "Abertura de teste",
      },
    );
  await page.goto("/app/organizations/" + A + "/financial/cash");
  await page
    .getByRole("button", { name: "Transferir entre contas", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Conta de origem").selectOption(account.public_id);
  await dialog.getByLabel("Conta de destino").selectOption(account.public_id);
  await dialog.getByLabel("Valor (BRL, ponto decimal)").fill("25.00");
  await dialog
    .getByRole("button", {
      name: "Confirmar transferir entre contas",
      exact: true,
    })
    .click();
  await expect(
    dialog.getByText("Escolha uma conta diferente da origem."),
  ).toBeVisible();
  await dialog.getByLabel("Conta de destino").selectOption(other.public_id);
  await dialog
    .getByRole("button", {
      name: "Confirmar transferir entre contas",
      exact: true,
    })
    .click();
  await expect(dialog).not.toBeVisible();
  expect(
    (
      await (
        await request(
          context,
          prefix() + "/financial-accounts/" + account.public_id + "/balance",
        )
      ).json()
    ).data.balance,
  ).toBe("75.00");
  expect(
    (
      await (
        await request(
          context,
          prefix() + "/financial-accounts/" + other.public_id + "/balance",
        )
      ).json()
    ).data.balance,
  ).toBe("125.00");
  const transfers = (
    await (
      await request(context, prefix() + "/financial-transfers?per_page=100")
    ).json()
  ).data;
  const transfer = transfers.find(
    (t: { source_account_public_id: string }) =>
      t.source_account_public_id === account.public_id,
  );
  expect(transferKey).toBeTruthy();
  const replay = await request(
    context,
    prefix() + "/financial-transfers",
    "POST",
    {
      source_account_public_id: account.public_id,
      destination_account_public_id: other.public_id,
      amount: "25.00",
      effective_date: transfer.effective_date,
    },
    transferKey,
  );
  expect(replay.status()).toBe(201);
  expect((await replay.json()).data.public_id).toBe(transfer.public_id);
  expect(
    (
      await (
        await request(
          context,
          prefix() + "/financial-accounts/" + account.public_id + "/balance",
        )
      ).json()
    ).data.balance,
  ).toBe("75.00");
  await page.goto(
    "/app/organizations/" + A + "/financial/transfers/" + transfer.public_id,
  );
  await expect(
    page.getByRole("link", { name: "Consultar débito da origem" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Consultar crédito do destino" }),
  ).toBeVisible();
});

test("viewer não recebe ações de escrita, inclusive em URL direta", async ({
  page,
  context,
}) => {
  const owner = await page.context().browser()!.newContext();
  await auth(owner);
  const { commitment } = await seed(owner);
  await owner.close();
  await login(page, "viewer");
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/commitments/" +
      commitment.public_id,
  );
  await expect(
    page.getByRole("heading", { name: "Compromisso a receber", exact: true }),
  ).toBeVisible();
  for (const name of [
    "Registrar recebimento",
    "Ajustar compromisso",
    "Cancelar compromisso",
  ])
    await expect(page.getByRole("button", { name, exact: true })).toHaveCount(
      0,
    );
  const r = await request(
    context,
    prefix() +
      "/financial-commitments/" +
      commitment.public_id +
      "/cancellation",
    "POST",
    { version: 1, reason: "Negado" },
    randomUUID(),
  );
  expect(r.status()).toBe(403);
});

test.beforeEach(() => resetFixtures());

test("cancelamento de evento é explícito, preserva histórico e recusa fatos realizados", async ({
  page,
  context,
}) => {
  await auth(context);
  const pending = await seed(context);
  await page.goto(
    "/app/organizations/" + A + "/financial/events/" + pending.event.public_id,
  );
  await page
    .getByRole("button", { name: "Cancelar evento", exact: true })
    .click();
  let dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Motivo do cancelamento")
    .fill("Cancelar previsão duplicada");
  await dialog
    .getByRole("button", { name: "Confirmar cancelar evento", exact: true })
    .click();
  await expect(
    page.getByText(
      "Evento cancelado. O histórico e os compromissos permanecem consultáveis.",
    ),
  ).toBeVisible();
  const cancelled = (
    await (
      await request(
        context,
        prefix() + "/economic-events/" + pending.event.public_id,
      )
    ).json()
  ).data;
  expect(cancelled.status).toBe("cancelled");
  expect(
    cancelled.commitments.every(
      (c: { status: string; pending_amount: string }) =>
        c.status === "cancelled" && c.pending_amount === "0.00",
    ),
  ).toBe(true);
  const settled = await seed(context);
  await create(
    context,
    "/financial-commitments/" + settled.commitment.public_id + "/receipts",
    {
      account_public_id: settled.account.public_id,
      amount: "20.00",
      effective_date: "2026-12-08",
      version: 1,
    },
  );
  await page.goto(
    "/app/organizations/" + A + "/financial/events/" + settled.event.public_id,
  );
  await page
    .getByRole("button", { name: "Cancelar evento", exact: true })
    .click();
  dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Motivo do cancelamento")
    .fill("Não deve apagar o caixa");
  await dialog
    .getByRole("button", { name: "Confirmar cancelar evento", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText(
    "Estorne explicitamente",
  );
  expect(
    (
      await (
        await request(
          context,
          prefix() + "/economic-events/" + settled.event.public_id,
        )
      ).json()
    ).data.status,
  ).toBe("active");
});

test("paginação de movimentos mantém conta e período na URL", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account, commitment } = await seed(context);
  let version = commitment.version;
  for (let i = 0; i < 21; i++) {
    const r = await create(
      context,
      "/financial-commitments/" + commitment.public_id + "/receipts",
      {
        account_public_id: account.public_id,
        amount: "1.00",
        effective_date: "2026-12-08",
        version,
      },
    );
    version = r.commitment.version;
  }
  await page.goto(
    "/app/organizations/" +
      A +
      "/financial/movements?" +
      new URLSearchParams({
        "filter[account_public_id]": account.public_id,
        "filter[effective_from]": "2026-12-08",
        "filter[effective_to]": "2026-12-08",
      }),
  );
  await expect(page.getByRole("table")).toBeVisible();
  await page
    .getByRole("button", { name: "Próxima página", exact: true })
    .click();
  await expect(page).toHaveURL(/page=2/);
  const url = new URL(page.url());
  expect(url.searchParams.get("filter[account_public_id]")).toBe(
    account.public_id,
  );
  expect(url.searchParams.get("filter[effective_from]")).toBe("2026-12-08");
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(2);
});

test("resposta atrasada da empresa anterior não aparece após alternância", async ({
  page,
  context,
}) => {
  const owner = await page.context().browser()!.newContext();
  await auth(owner);
  const { account, commitment } = await seed(owner);
  await create(
    owner,
    "/financial-commitments/" + commitment.public_id + "/receipts",
    {
      account_public_id: account.public_id,
      amount: "1.00",
      effective_date: "2026-12-08",
      version: 1,
    },
  );
  await owner.close();
  await auth(context, "consultant");
  let release: () => void = () => {};
  let captured: () => void = () => {};
  const paused = new Promise<void>((r) => (release = r));
  const started = new Promise<void>((r) => (captured = r));
  await page.route(
    API + prefix() + "/financial-movements?**",
    async (route) => {
      const response = await route.fetch();
      captured();
      await paused;
      await route.fulfill({ response }).catch(() => {});
    },
  );
  await page.goto("/app/organizations/" + A + "/financial/movements");
  await started;
  await page.goto(
    "/app/organizations/10000000-0000-4000-8000-000000000002/financial/movements",
  );
  await expect(
    page.getByText("Nenhuma movimentação encontrada."),
  ).toBeVisible();
  release();
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByText(account.name, { exact: true })).toHaveCount(0);
});

test("abertura zero é confirmada pela interface sem inventar movimento", async ({
  page,
  context,
}) => {
  await auth(context);
  const { account } = await seed(context);
  await page.goto("/app/organizations/" + A + "/financial/cash");
  await page
    .getByRole("button", {
      name: "Confirmar abertura de " + account.name,
      exact: true,
    })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Direção").selectOption("in");
  await dialog
    .getByLabel("Motivo e origem do saldo")
    .fill("Conta sem recursos na abertura");
  await dialog
    .getByRole("button", {
      name: "Confirmar confirmar abertura de " + account.name.toLowerCase(),
      exact: true,
    })
    .click();
  await expect(dialog).not.toBeVisible();
  const balance = (
    await (
      await request(
        context,
        prefix() + "/financial-accounts/" + account.public_id + "/balance",
      )
    ).json()
  ).data;
  expect(balance.balance).toBe("0.00");
  expect(balance.source).toBe("ledger");
  const movements = (
    await (
      await request(
        context,
        prefix() + "/financial-accounts/" + account.public_id + "/movements",
      )
    ).json()
  ).data;
  expect(movements).toHaveLength(0);
});
