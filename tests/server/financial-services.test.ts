import { expect, test, vi } from "vitest";

import {
  createFinancialServices,
  readResource,
} from "../../src/shared/financial/services";
const account = {
  public_id: "10000000-0000-4000-8000-000000000001",
  name: "Caixa",
  type: "cash",
  status: "active",
  version: 1,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};
test("serviços preservam escopo, versão, filtros e não repetem mutações", async () => {
  const request = vi.fn().mockResolvedValue({ data: { data: account } });
  const api = createFinancialServices({ request });
  await api.accounts.update(account.public_id, { name: "Banco", version: 1 });
  expect(request).toHaveBeenCalledWith(
    "financial-accounts/" + account.public_id,
    { method: "PATCH", body: { name: "Banco", version: 1 }, retries: 0 },
    "resource",
  );
  request.mockResolvedValue({
    data: {
      data: [account],
      links: {},
      meta: { current_page: 2, last_page: 2, total: 21, per_page: 20 },
    },
  });
  await api.accounts.list({
    page: 2,
    "filter[status]": "inactive",
    sort: "-name",
  });
  expect(request).toHaveBeenLastCalledWith(
    "financial-accounts",
    expect.objectContaining({
      query: { page: 2, "filter[status]": "inactive", sort: "-name" },
    }),
    "resource",
  );
});
test("respostas incompatíveis falham fechadas", () => {
  expect(() =>
    readResource("financial-accounts", { ...account, type: "crypto" }),
  ).toThrow();
  expect(() =>
    readResource("financial-accounts", { ...account, version: 0 }),
  ).toThrow();
});
