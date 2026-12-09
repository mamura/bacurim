"use client";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { QueryNotice } from "./query-notice";
import { RecurrenceActions } from "./recurrence-actions";
import { frequencyLabels } from "./recurrences-page";
import { ReportReturn } from "./report-return";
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
    async (signal: AbortSignal) => ({
      rule: await api.planning.get(
        "recurrence",
        "recurrences/" + encodeURIComponent(id),
        {},
        signal,
      ),
      categories: await allCategories(api, signal),
    }),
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
          <ReportReturn />
          <RecurrenceActions
            key={state.data.rule.version}
            rule={state.data.rule}
            categories={state.data.categories}
            reload={state.reload}
          />
          <p>
            Versão {state.data.rule.version}. Autor da regra:{" "}
            {state.data.rule.created_by}. O histórico financeiro está disponível
            em cada ocorrência.
          </p>
          <h2 className="heading-md">{state.data.rule.template.description}</h2>
          <p>
            {frequencyLabels[state.data.rule.frequency]} · intervalo{" "}
            {state.data.rule.interval} · início{" "}
            {formatDate(state.data.rule.starts_on)} ·{" "}
            {formatMoney(state.data.rule.template.amount)} por ocorrência ·
            vencimento após {state.data.rule.template.due_days} dias.
          </p>
          <p role="status">
            Regra {state.data.rule.status === "active" ? "ativa" : "encerrada"}.
            Ocorrências persistidas: {state.data.rule.occurrences?.length ?? 0}.
          </p>
          <p>
            Janela de geração da API: 12 meses do calendário empresarial. Abaixo
            estão somente as ocorrências efetivamente devolvidas, sem presumir
            geração além desse intervalo.
          </p>
          {(state.data.rule.occurrences?.length ?? 0) > 0 && (
            <p>
              Datas materializadas:{" "}
              {formatDate(state.data.rule.occurrences![0].occurrence_date)} a{" "}
              {formatDate(
                state.data.rule.occurrences![
                  state.data.rule.occurrences!.length - 1
                ].occurrence_date,
              )}
              .
            </p>
          )}
          <ul className="space-y-2">
            {state.data.rule.occurrences?.map((o) => (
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
