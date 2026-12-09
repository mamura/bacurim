"use client";
import type { Forecast } from "@shared/financial/planning";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { FormField } from "@shared/ui/form-field";
import { Pagination } from "@shared/ui/pagination";
import { NativeSelect } from "@shared/ui/select";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { DataQuality } from "./data-quality";
import { QueryNotice } from "./query-notice";
import { Metrics } from "./report-presentation";
import { SourceLinks } from "./report-sources";
import { useWorkspace } from "./workspace";
const kindLabels: Record<string, string> = {
  commitment: "Compromisso pendente",
  recurrence_preview: "Prévia de recorrência não materializada",
  posted_movement: "Movimento já registrado com data futura",
};
export function ForecastSources({
  forecast,
  month,
}: {
  forecast: Forecast;
  month: string;
}) {
  const { api, base } = useWorkspace();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const selected = forecast.months.find((m) => m.month === month);
  const load = useCallback(
    async (signal: AbortSignal) =>
      selected
        ? api.planning.list(
            "source",
            "forecast/" + encodeURIComponent(month) + "/sources",
            { page },
            signal,
          )
        : null,
    [api, month, page, selected],
  );
  const state = useFinancialQuery(load);
  const returnTo = base + "/forecast?month=" + month;
  return (
    <section className="space-y-4" aria-label="Composição mensal da projeção">
      <h2 className="heading-md">Composição mensal</h2>
      <FormField label="Mês da projeção">
        {(p) => (
          <NativeSelect
            {...p}
            value={selected?.month ?? ""}
            onChange={(e) =>
              router.replace(base + "/forecast?month=" + e.target.value, {
                scroll: false,
              })
            }
          >
            <option value="" disabled>
              Selecione um mês do horizonte
            </option>
            {forecast.months.map((m) => (
              <option key={m.month} value={m.month}>
                {m.month}
              </option>
            ))}
          </NativeSelect>
        )}
      </FormField>
      {!selected ? (
        <p role="alert">
          O mês solicitado está fora do horizonte atual. Selecione um dos 12
          períodos devolvidos pela API.
        </p>
      ) : (
        <>
          <p>
            {formatDate(selected.from)} a {formatDate(selected.through)}.
            Origens consideradas: {selected.source_count}.
          </p>
          <DataQuality
            id="forecast-month-quality"
            label={"projeção de " + month}
            quality={selected.quality}
          />
          <Metrics
            describedBy="forecast-month-quality"
            items={{
              "Abertura prevista do mês": selected.opening_balance,
              "Entradas previstas do mês": selected.expected_inflows,
              "Saídas previstas do mês": selected.expected_outflows,
              "Fechamento previsto do mês": selected.closing_balance,
              "Entradas vencidas consideradas": selected.overdue_inflows,
              "Saídas vencidas consideradas": selected.overdue_outflows,
            }}
          />
          <QueryNotice state={state} reload={state.reload} />
          {state.status === "ready" && state.data && (
            <>
              {!state.data.data.length && (
                <p>Nenhuma origem conhecida neste mês.</p>
              )}
              <ul className="space-y-4">
                {state.data.data.map((source, i) => (
                  <li
                    key={
                      source.public_id ??
                      String(source.recurrence_public_id) +
                        ":" +
                        source.occurrence_date +
                        ":" +
                        i
                    }
                    className="rounded border border-border p-4 space-y-2"
                  >
                    <p className="font-semibold">
                      {source.description ?? "Origem financeira"}
                    </p>
                    <p>
                      {kindLabels[source.source_kind ?? ""] ??
                        "Origem prevista"}{" "}
                      ·{" "}
                      {source.nature === "receivable"
                        ? "Entrada prevista"
                        : "Saída prevista"}{" "}
                      ·{" "}
                      {formatMoney(
                        source.pending_amount ?? source.amount ?? "",
                      )}
                    </p>
                    <p>
                      Vencimento / data efetiva original:{" "}
                      {formatDate(source.due_date ?? "")}.{" "}
                      {source.overdue
                        ? "Vencido ainda pendente, considerado no primeiro mês."
                        : ""}
                    </p>
                    <SourceLinks
                      source={source}
                      mode="forecast"
                      returnTo={returnTo}
                    />
                  </li>
                ))}
              </ul>
              <Pagination
                page={state.data.meta.current_page}
                last={state.data.meta.last_page}
                total={state.data.meta.total}
                onPage={setPage}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
