import { ApiError } from "@shared/http";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import { StatusAction } from "../../src/features/financial-management/components/status-action";
test("resultado incerto recarrega sem anunciar transição confirmada", async () => {
  const done = vi.fn();
  const reload = vi.fn();
  const user = userEvent.setup();
  render(
    <StatusAction
      name="Caixa"
      status="active"
      update={() => Promise.reject(new ApiError("network"))}
      onDone={done}
      onReload={reload}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Desativar Caixa" }));
  await user.click(screen.getByRole("button", { name: "Confirmar desativar" }));
  await screen.findByRole("alert");
  await user.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(done).not.toHaveBeenCalled();
  expect(reload).toHaveBeenCalledOnce();
});
test("confirma sucesso somente após resposta da operação", async () => {
  const done = vi.fn();
  const reload = vi.fn();
  const user = userEvent.setup();
  render(
    <StatusAction
      name="Caixa"
      status="inactive"
      update={() => Promise.resolve()}
      onDone={done}
      onReload={reload}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Reativar Caixa" }));
  await user.click(screen.getByRole("button", { name: "Confirmar reativar" }));
  await waitFor(() => expect(done).toHaveBeenCalledOnce());
  expect(reload).not.toHaveBeenCalled();
});
