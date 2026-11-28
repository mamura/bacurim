import { AccountsPage } from "@features/financial-management";
import { render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { expect, test, vi } from "vitest";
const state = vi.hoisted(() => ({
  active: {
    public_id: "10000000-0000-4000-8000-000000000001",
    name: "Empresa",
    role: "owner",
    membership_public_id: "membership",
  },
  status: "ready",
  revision: 1,
  store: { refresh: vi.fn() },
}));
vi.mock("@shared/organizations/active-organization", () => ({
  useActiveOrganization: () => state,
}));
test("StrictMode mantém consultas funcionais após reativar o escopo", async () => {
  const account = {
    public_id: "20000000-0000-4000-8000-000000000001",
    name: "Caixa StrictMode",
    type: "cash",
    status: "active",
    version: 1,
    created_at: "2026-11-28T12:00:00Z",
    updated_at: "2026-11-28T12:00:00Z",
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            data: [account],
            links: {},
            meta: { current_page: 1, last_page: 1, total: 1, per_page: 20 },
          }),
          { headers: { "Content-Type": "application/json" } },
        ),
    ),
  );
  render(
    <StrictMode>
      <AccountsPage />
    </StrictMode>,
  );
  expect(
    await screen.findByRole("cell", { name: "Caixa StrictMode" }),
  ).toBeInTheDocument();
});
