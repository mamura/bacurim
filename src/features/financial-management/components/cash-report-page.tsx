"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { validCivilDate } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { DataTable, TableCell, TableRow } from "@shared/ui/table";
import Link from "next/link";
import { useCallback } from "react";

import { useReportFilters } from "../hooks/use-report-filters";
import { AmountChart } from "./amount-chart";
import { DataQuality } from "./data-quality";
import { QueryNotice } from "./query-notice";
import { ReportControls } from "./report-controls";
import { maybeMoney, Metrics, PeriodLabel } from "./report-presentation";
import { ReportSources } from "./report-sources";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function CashReportPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base } = useWorkspace();
  const { query, key, update } = useReportFilters();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const q = JSON.parse(key) as Record<string, string>;
      return validCivilDate(q.from ?? "") && validCivilDate(q.through ?? "")
        ? api.planning.get("cash", "reports/cash-flow", q, signal)
        : null;
    },
    [api, key],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Fluxo de caixa realizado"
      description="Movimentos por data efetiva. Transferências internas aparecem separadamente e não inflam entradas e saídas externas do consolidado."
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Fluxo realizado" },
      ]}
    >
      <ReportControls key={key} mode="cash" query={query} update={update} />
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" &&
        (state.data ? (
          <div className="space-y-6">
            <DataQuality
              id="report-quality"
              quality={state.data.quality}
              label="caixa"
            />
            <PeriodLabel
              period={state.data.period}
              reference={state.data.reference_date}
            />
            <Metrics
              describedBy="report-quality"
              items={{
                "Saldo inicial": state.data.initial_balance,
                "Entradas externas": state.data.external_inflows,
                "Saídas externas": state.data.external_outflows,
                "Saldo final": state.data.final_balance,
              }}
            />
            <AmountChart
              title="Movimentos por tipo"
              items={[
                {
                  label: "Entradas externas",
                  value: state.data.external_inflows,
                },
                {
                  label: "Saídas externas",
                  value: state.data.external_outflows,
                },
                {
                  label: "Transferências internas recebidas",
                  value: state.data.internal_inflows,
                },
                {
                  label: "Transferências internas enviadas",
                  value: state.data.internal_outflows,
                },
                {
                  label: "Ajustes de abertura no período",
                  value: state.data.opening_adjustments,
                },
              ]}
            />
            <p>
              Parte conhecida da posição inicial:{" "}
              {maybeMoney(state.data.known_initial_balance)}. Parte conhecida da
              posição final: {maybeMoney(state.data.known_final_balance)}.
              Valores parciais não substituem o saldo consolidado.
            </p>
            <DataTable
              caption="Posição por conta no período"
              headers={[
                "Conta",
                "Estado",
                "Saldo inicial (BRL)",
                "Saldo final (BRL)",
                "Detalhamento",
              ]}
            >
              {state.data.accounts.map((a) => (
                <TableRow key={a.public_id}>
                  <TableCell>{a.name}</TableCell>
                  <TableCell>
                    {a.status === "active" ? "Ativa" : "Inativa"}
                  </TableCell>
                  <TableCell>{maybeMoney(a.initial_balance)}</TableCell>
                  <TableCell>{maybeMoney(a.closing_balance)}</TableCell>
                  <TableCell>
                    <Link
                      className="underline"
                      href={
                        base +
                        "/reports/cash?" +
                        new URLSearchParams({
                          ...query,
                          account_public_id: a.public_id,
                        })
                      }
                    >
                      Detalhar conta mantendo período
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </DataTable>
            <ReportSources key={key} mode="cash" query={query} />
          </div>
        ) : (
          <p>Selecione o período para consultar o fluxo realizado.</p>
        ))}
    </PageContent>
  );
}
