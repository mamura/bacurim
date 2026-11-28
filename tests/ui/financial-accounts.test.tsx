import { AccountsPage } from "@features/financial-management";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, expect, test, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  get: vi.fn(),
  update: vi.fn(),
  canWrite: true,
}));
const stableApi = { accounts: mocks };
vi.mock("../../src/features/financial-management/components/workspace", () => ({
  FinancialWorkspace: ({ children }: { children: ReactNode }) => children,
  useWorkspace: () => ({
    api: stableApi,
    canWrite: mocks.canWrite,
    base: "/app/organizations/org/financial",
  }),
}));
const account = {
  public_id: "account",
  name: "Caixa principal",
  type: "cash",
  status: "inactive",
  version: 2,
};
beforeEach(() => {
  mocks.canWrite = true;
  mocks.list.mockResolvedValue({
    data: [account],
    meta: { current_page: 1, last_page: 1, total: 1 },
  });
  mocks.create.mockResolvedValue(account);
  mocks.get.mockResolvedValue(account);
});
test("exibe contas inativas sem saldo inventado e permite cadastro confirmado", async () => {
  const user = userEvent.setup();
  render(<AccountsPage />);
  expect(
    await screen.findByRole("cell", { name: "Caixa principal", exact: true }),
  ).toBeInTheDocument();
  expect(screen.getByText("Inativa")).toBeInTheDocument();
  expect(screen.queryByText("R$ 0,00")).not.toBeInTheDocument();
  await user.click(
    screen.getByRole("button", { name: "Nova conta", exact: true }),
  );
  await user.type(screen.getByLabelText("Nome da conta"), "Banco");
  await user.click(screen.getByRole("button", { name: "Salvar conta" }));
  await waitFor(() =>
    expect(mocks.create).toHaveBeenCalledWith({ name: "Banco", type: "bank" }),
  );
  expect(
    await screen.findByText("Conta salva com sucesso."),
  ).toBeInTheDocument();
});
test("viewer não recebe controles de escrita", async () => {
  mocks.canWrite = false;
  render(<AccountsPage />);
  await screen.findByRole("cell", { name: "Caixa principal", exact: true });
  expect(
    screen.queryByRole("button", { name: "Nova conta" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /Editar/ }),
  ).not.toBeInTheDocument();
});
