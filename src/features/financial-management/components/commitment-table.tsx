"use client";
import type {
  EconomicEvent,
  FinancialCommitment,
} from "@shared/financial/contracts";
import {
  formatDate,
  formatMoney,
  natureLabels,
} from "@shared/financial/values";
import Link from "next/link";

import { FinancialTable, linkStyle, TableCell, TableRow } from "./presentation";
import { useWorkspace } from "./workspace";
export function CommitmentTable({
  items,
  events = {},
}: {
  items: FinancialCommitment[];
  events?: Record<string, EconomicEvent>;
}) {
  const { base } = useWorkspace();
  return (
    <FinancialTable
      caption="Compromissos financeiros"
      headers={[
        "Compromisso",
        "Evento de origem",
        "Valor esperado",
        "Saldo pendente",
        "Vencimento",
        "Situação",
        "Condição temporal",
      ]}
    >
      {items.map((c) => (
        <TableRow key={c.public_id}>
          <TableCell>
            <Link
              className={linkStyle}
              href={base + "/commitments/" + c.public_id}
            >
              {c.nature === "receivable" ? "A receber" : "A pagar"}{" "}
              <span className="sr-only">{c.public_id}</span>
            </Link>
          </TableCell>
          <TableCell>
            <Link
              className={linkStyle}
              href={base + "/events/" + c.event_public_id}
            >
              {events[c.event_public_id]?.description ?? c.event_public_id}
            </Link>
            {events[c.event_public_id] && (
              <span className="block">
                {natureLabels[events[c.event_public_id].nature]}
              </span>
            )}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {formatMoney(c.expected_amount)}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {formatMoney(c.pending_amount)}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {formatDate(c.due_date)}
          </TableCell>
          <TableCell>Pendente</TableCell>
          <TableCell>
            {c.temporal_status === "overdue" ? "Vencido" : "A vencer"}
            <span className="block whitespace-nowrap">
              Referência: {formatDate(c.reference_date)}
            </span>
          </TableCell>
        </TableRow>
      ))}
    </FinancialTable>
  );
}
