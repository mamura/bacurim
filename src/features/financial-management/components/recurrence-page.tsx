"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { QueryNotice } from "./query-notice";
import { frequencyLabels } from "./recurrences-page";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function RecurrencePage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <Content id={id} />
    </FinancialWorkspace>
  );
}
function Content({ id }: { id: string }) {
  const { api, base } = useWorkspace();
  const load = useCallback(
    (signal: AbortSignal) =>
      api.planning.get(
        "recurrence",
        "recurrences/" + encodeURIComponent(id),
        {},
        signal,
      ),
    [api, id],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Regra recorrente"
      breadcrumbs={[
        { label: "Recorrências", href: base + "/recurrences" },
        { label: "Detalhes" },
      ]}
    >
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <div className="space-y-4">
          <h2 className="heading-md">{state.data.template.description}</h2>
          <p>
            {frequencyLabels[state.data.frequency]} · intervalo{" "}
            {state.data.interval} · início {formatDate(state.data.starts_on)} ·{" "}
            {formatMoney(state.data.template.amount)} por ocorrência ·
            vencimento após {state.data.template.due_days} dias.
          </p>
          <p role="status">
            Regra {state.data.status === "active" ? "ativa" : "encerrada"}.
            Ocorrências persistidas: {state.data.occurrences?.length ?? 0}.
          </p>
          <p>
            Janela de geração da API: 12 meses do calendário empresarial. Abaixo
            estão somente as ocorrências efetivamente devolvidas, sem presumir
            geração além desse intervalo.
          </p>
          {(state.data.occurrences?.length ?? 0) > 0 && (
            <p>
              Datas materializadas:{" "}
              {formatDate(state.data.occurrences![0].occurrence_date)} a{" "}
              {formatDate(
                state.data.occurrences![state.data.occurrences!.length - 1]
                  .occurrence_date,
              )}
              .
            </p>
          )}
          <ul className="space-y-2">
            {state.data.occurrences?.map((o) => (
              <li key={o.occurrence_date}>
                <Link
                  className="underline"
                  href={base + "/events/" + o.event_public_id}
                >
                  Ocorrência de {formatDate(o.occurrence_date)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </PageContent>
  );
}
