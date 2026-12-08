"use client";

import type {
  EconomicEvent,
  FinancialCommitment,
} from "@shared/financial/contracts";
import {
  commitmentStatusLabels,
  formatDate,
  formatMoney,
  natureLabels,
} from "@shared/financial/values";
import {
  DataTable,
  type DataTableHeader,
  TableCell,
  tableLinkStyle,
  TableRow,
} from "@shared/ui/table";
import { CircleAlert, Clock } from "lucide-react";
import Link from "next/link";

import { useWorkspace } from "./workspace";

interface CommitmentTableProps {
  items: FinancialCommitment[];
  events?: Record<string, EconomicEvent>;
}

export const commitmentHeaders: readonly DataTableHeader[] = [
  "Compromisso",
  "Evento de origem",
  {
    label: "Valor esperado",
    align: "right",
    className: "whitespace-nowrap",
  },
  {
    label: "Saldo pendente",
    align: "right",
    className: "whitespace-nowrap",
  },
  {
    label: "Vencimento",
    className: "whitespace-nowrap",
  },
  "Valor válido",
  "Realizado",
  "Situação",
  {
    label: "Condição temporal",
    className: "whitespace-nowrap",
  },
];

export function CommitmentTable({ items, events = {} }: CommitmentTableProps) {
  const { base } = useWorkspace();

  return (
    <DataTable caption="Compromissos financeiros" headers={commitmentHeaders}>
      {items.map((commitment) => {
        const event = events[commitment.event_public_id];

        const isOverdue = commitment.temporal_status === "overdue";

        const TemporalIcon = isOverdue ? CircleAlert : Clock;

        return (
          <TableRow key={commitment.public_id}>
            <TableCell>
              <Link
                className={tableLinkStyle}
                href={base + "/commitments/" + commitment.public_id}
              >
                {commitment.nature === "receivable" ? "A receber" : "A pagar"}

                <span className="sr-only"> {commitment.public_id}</span>
              </Link>
            </TableCell>

            <TableCell>
              <div className="min-w-0 space-y-0.5">
                <Link
                  className={tableLinkStyle}
                  href={base + "/events/" + commitment.event_public_id}
                >
                  {event?.description ?? commitment.event_public_id}
                </Link>

                {event && (
                  <span className="block body-sm text-text-secondary">
                    {natureLabels[event.nature]}
                  </span>
                )}
              </div>
            </TableCell>

            <TableCell align="right" className="whitespace-nowrap tabular-nums">
              {formatMoney(commitment.expected_amount)}
            </TableCell>

            <TableCell
              align="right"
              className="whitespace-nowrap font-medium tabular-nums"
            >
              {formatMoney(commitment.pending_amount)}
            </TableCell>

            <TableCell className="whitespace-nowrap tabular-nums">
              {formatDate(commitment.due_date)}
            </TableCell>

            <TableCell align="right">
              {formatMoney(commitment.valid_amount)}
            </TableCell>
            <TableCell align="right">
              {formatMoney(commitment.realized_amount)}
            </TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-2 whitespace-nowrap text-text-secondary">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full bg-warning"
                />
                {commitmentStatusLabels[commitment.status]}
              </span>
            </TableCell>

            <TableCell>
              <div className="space-y-0.5">
                <span
                  className={
                    isOverdue
                      ? "inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-error"
                      : "inline-flex items-center gap-1.5 whitespace-nowrap text-text-secondary"
                  }
                >
                  <TemporalIcon size={14} aria-hidden="true" />

                  {commitment.temporal_status === null
                    ? "Sem pendência ativa"
                    : isOverdue
                      ? "Vencido"
                      : "A vencer"}
                </span>

                <span className="block whitespace-nowrap body-sm text-text-secondary">
                  Referência: {formatDate(commitment.reference_date)}
                </span>
              </div>
            </TableCell>
          </TableRow>
        );
      })}
    </DataTable>
  );
}
