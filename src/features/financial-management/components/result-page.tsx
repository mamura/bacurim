"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { validCivilDate } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { useCallback } from "react";

import { useReportFilters } from "../hooks/use-report-filters";
import { AmountChart } from "./amount-chart";
import { DataQuality } from "./data-quality";
import { QueryNotice } from "./query-notice";
import { ReportControls } from "./report-controls";
import { Metrics, PeriodLabel } from "./report-presentation";
import { ReportSources } from "./report-sources";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function ResultPage() {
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
        ? api.planning.get("result", "reports/financial-result", q, signal)
        : null;
    },
    [api, key],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Resultado por competência"
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Resultado" },
      ]}
      description="Receitas menos custos e despesas por competência. Pagamentos, recebimentos e transferências não mudam o reconhecimento econômico."
    >
      <ReportControls key={key} mode="result" query={query} update={update} />
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" &&
        (state.data ? (
          <div className="space-y-6">
            <DataQuality
              id="report-quality"
              quality={state.data.quality}
              label="resultado"
            />
            <PeriodLabel
              period={state.data.period}
              reference={state.data.reference_date}
            />
            <Metrics
              describedBy="report-quality"
              items={{
                Receitas: state.data.income,
                Custos: state.data.cost,
                Despesas: state.data.expense,
                "Resultado econômico": state.data.result,
              }}
            />
            <AmountChart
              title="Composição do resultado por categoria"
              items={state.data.composition.map((c) => ({
                label: c.category_name + " — " + c.nature,
                value: c.result_contribution,
              }))}
            />
            <ReportSources key={key} mode="result" query={query} />
            {state.data.owner_view && (
              <section className="space-y-3">
                <h2 className="heading-md">Empresa e proprietário</h2>
                <p>
                  Comparação explicativa entre resultado por competência e
                  retiradas líquidas por caixa no período. O indicador retido
                  não representa saldo bancário nem lucro distribuível.
                </p>
                <Metrics
                  describedBy="report-quality"
                  items={{
                    "Retiradas líquidas por caixa":
                      state.data.owner_view.owner_distributions_cash,
                    "Indicador de resultado retido":
                      state.data.owner_view.retained_result_indicator,
                  }}
                />
              </section>
            )}
            <p>
              Origens econômicas no recorte: {state.data.quality.source_count}.
              Cobertura da base não verificada.
            </p>
          </div>
        ) : (
          <p>Selecione o período para consultar o resultado.</p>
        ))}
    </PageContent>
  );
}
