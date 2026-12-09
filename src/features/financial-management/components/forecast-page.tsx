"use client";
import {
  allAccounts,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { formatDate } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { PageContent } from "@shared/ui/page-content";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";

import { DataQuality } from "./data-quality";
import { ForecastSources } from "./forecast-sources";
import { ForecastVisualization } from "./forecast-visualization";
import { QueryNotice } from "./query-notice";
import { maybeMoney, Metrics } from "./report-presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function ForecastPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base } = useWorkspace();
  const month = useSearchParams().get("month");
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [forecast, accounts] = await Promise.all([
        api.planning.get("forecast", "forecast", {}, signal),
        allAccounts(api, signal),
      ]);
      return { forecast, accounts };
    },
    [api],
  );
  const state = useFinancialQuery(load);
  const reload = state.reload;
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void reload();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reload]);

  return (
    <PageContent
      title="Projeção financeira"
      breadcrumbs={[{ label: "Financeiro", href: base }, { label: "Projeção" }]}
      description="Expectativa dos próximos 12 períodos mensais, derivada dos fatos conhecidos. Projeção não é fluxo realizado nem garantia de recebimento."
    >
      <Button
        type="button"
        onClick={state.reload}
        disabled={state.status === "loading"}
      >
        Atualizar projeção
      </Button>
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <div className="space-y-6">
          <p>
            Referência empresarial definida pela API:{" "}
            {formatDate(state.data.forecast.reference_date)}. Moeda: BRL.
            Horizonte: {state.data.forecast.horizon_months} meses, até{" "}
            {formatDate(state.data.forecast.months[11].through)}.
          </p>
          <DataQuality
            id="forecast-quality"
            quality={state.data.forecast.quality}
            label="projeção"
          />
          <Metrics
            describedBy="forecast-quality"
            items={{
              "Posição inicial completa": state.data.forecast.initial_balance,
              "Parte conhecida da posição inicial":
                state.data.forecast.known_initial_balance,
            }}
          />
          <section className="space-y-3">
            <h2 className="heading-md">Origem da posição inicial</h2>
            {!state.data.forecast.opening_sources.length && (
              <p>
                Nenhuma conta disponível para estabelecer a posição inicial.
              </p>
            )}
            <ul className="space-y-2">
              {state.data.forecast.opening_sources.map((s) => (
                <li key={s.account_public_id}>
                  {state.data.accounts.find(
                    (a) => a.public_id === s.account_public_id,
                  )?.name ?? "Conta financeira"}
                  : {maybeMoney(s.balance)} ·{" "}
                  {s.opening_date
                    ? "abertura em " + formatDate(s.opening_date)
                    : "abertura não confirmada"}
                </li>
              ))}
            </ul>
          </section>
          <ForecastVisualization forecast={state.data.forecast} />
          <ForecastSources
            key={month ?? state.data.forecast.months[0].month}
            forecast={state.data.forecast}
            month={month ?? state.data.forecast.months[0].month}
          />
        </div>
      )}
    </PageContent>
  );
}
