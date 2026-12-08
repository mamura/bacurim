import { expect, test } from "@playwright/test";

import {
  cents,
  createLifecycleServices,
  readLifecycle,
} from "../../src/shared/financial/lifecycle";
import { formatMoney } from "../../src/shared/financial/values";
const id = "10000000-0000-4000-8000-000000000001";
test("saldos assinados e indisponíveis preservam precisão e autoridade", () => {
  const balance = {
    account_public_id: id,
    balance: null,
    currency: "BRL",
    source: "unavailable",
    reference_date: "2026-12-08",
    as_of: "2026-12-08T00:00:00Z",
  };
  expect(readLifecycle("balance", balance)).toEqual(balance);
  expect(() =>
    readLifecycle("balance", { ...balance, balance: "0.00" }),
  ).toThrow();
  expect(() =>
    readLifecycle("balance", { ...balance, source: "ledger", balance: "1x00" }),
  ).toThrow();
  expect(formatMoney("-100000000000000000.01")).toBe(
    "R$ -100.000.000.000.000.000,01",
  );
  expect(cents("9999999999999999.99") - cents("0.01")).toBe(
    BigInt("999999999999999998"),
  );
});
test("operações usam exatamente a chave e o payload sem retry automático", async () => {
  const calls: unknown[] = [];
  const api = createLifecycleServices({
    request: async (path, options) => {
      calls.push({ path, options });
      return {
        status: 201,
        headers: new Headers(),
        data: { data: { public_id: id } },
      } as never;
    },
  });
  const body = { amount: "40.00", version: 1 };
  await api.write("financial-commitments/" + id + "/cancellation", body, id);
  await api.write("financial-commitments/" + id + "/cancellation", body, id);
  expect(calls[0]).toEqual(calls[1]);
  expect(calls[0]).toMatchObject({
    options: { retries: 0, headers: { "Idempotency-Key": id }, body },
  });
});
