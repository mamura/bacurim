import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { resetFixtures } from "./helpers";
import { A, auth, B, create, prefix, request, seed } from "./helpers";

test("API real reautoriza leitura e escrita e isola UUIDs de empresas", async ({
  browser,
}) => {
  const owner = await browser.newContext();
  await auth(owner);
  const { account, commitment } = await seed(owner);
  const realization = await create(
    owner,
    "/financial-commitments/" + commitment.public_id + "/receipts",
    {
      account_public_id: account.public_id,
      amount: "10.00",
      effective_date: "2026-12-08",
      version: commitment.version,
    },
  );
  const endpoints = [
    "/financial-accounts/" + account.public_id + "/balance",
    "/financial-commitments/" + commitment.public_id,
    "/financial-realizations/" + realization.public_id,
    "/financial-movements/" + realization.movement_public_id,
  ];
  const consultant = await browser.newContext();
  await auth(consultant, "consultant");
  for (const endpoint of endpoints) {
    expect((await request(consultant, prefix(A) + endpoint)).status()).toBe(
      200,
    );
    expect((await request(consultant, prefix(B) + endpoint)).status()).toBe(
      404,
    );
  }
  const destination = await create(owner, "/financial-accounts", {
    name: "Destino isolado " + randomUUID(),
    type: "cash",
  });
  const key = randomUUID();
  expect(
    (
      await request(
        consultant,
        prefix(A) + "/financial-transfers",
        "POST",
        {
          source_account_public_id: account.public_id,
          destination_account_public_id: destination.public_id,
          amount: "1.00",
          effective_date: "2026-12-08",
        },
        key,
      )
    ).status(),
  ).toBe(403);
  for (const role of ["owner", "admin", "member", "viewer"]) {
    const ctx = await browser.newContext();
    await auth(ctx, role);
    expect((await request(ctx, prefix() + endpoints[3])).status()).toBe(200);
    const result = await request(
      ctx,
      prefix() + "/financial-accounts",
      "POST",
      { name: "Papel " + role + " " + randomUUID(), type: "cash" },
    );
    expect(result.status()).toBe(role === "viewer" ? 403 : 201);
    await ctx.close();
  }
  await owner.close();
  await consultant.close();
});

test.beforeEach(() => resetFixtures());
