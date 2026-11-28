import type { FinancialCommitment } from "@shared/financial/contracts";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { CommitmentTable } from "../../src/features/financial-management/components/commitment-table";
vi.mock("../../src/features/financial-management/components/workspace", () => ({
  useWorkspace: () => ({ base: "/app/organizations/org/financial" }),
}));
test("vencido continua pendente e vínculos preservam organização", () => {
  const item = {
    public_id: "commitment",
    event_public_id: "event",
    nature: "payable",
    expected_amount: "9007199254740993.99",
    pending_amount: "9007199254740993.99",
    due_date: "2026-01-01",
    reference_date: "2026-11-28",
    status: "pending",
    temporal_status: "overdue",
  } as FinancialCommitment;
  render(<CommitmentTable items={[item]} />);
  expect(screen.getByText("Pendente")).toBeInTheDocument();
  expect(screen.getByText("Vencido")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "event" })).toHaveAttribute(
    "href",
    "/app/organizations/org/financial/events/event",
  );
  expect(screen.getAllByText("R$ 9.007.199.254.740.993,99")).toHaveLength(2);
  expect(
    screen.queryByRole("button", { name: /Pagar|Receber/ }),
  ).not.toBeInTheDocument();
});
