"use client";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import {
  dateError,
  integerError,
  templateFields,
  templatePayload,
} from "../model/recurrence-fields";
import { LifecycleAction } from "./lifecycle-action";
import { QueryNotice } from "./query-notice";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export const frequencyLabels = {
  daily: "Diária",
  weekly: "Semanal",
  monthly: "Mensal",
  yearly: "Anual",
};
export function RecurrencesPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base } = useWorkspace();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const load = useCallback(
    async (signal: AbortSignal) => ({
      rules: await api.planning.list(
        "recurrence",
        "recurrences",
        { page },
        signal,
      ),
      categories: await allCategories(api, signal),
    }),
    [api, page],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Recorrências"
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Recorrências" },
      ]}
      description="Cada ocorrência tem seu próprio evento econômico. A regra e os fatos já gerados permanecem distintos."
    >
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <div className="space-y-4">
          <LifecycleAction
            label="Criar recorrência"
            description="A API materializará as ocorrências da janela empresarial de 12 meses. Revise frequência, início e valor por ocorrência; não há realização de caixa automática."
            path="recurrences"
            fields={[
              ...templateFields(state.data.categories),
              {
                name: "starts_on",
                label: "Início da regra",
                type: "date",
                validate: dateError,
              },
              {
                name: "frequency",
                label: "Frequência",
                value: "monthly",
                options: Object.entries(frequencyLabels).map(
                  ([value, label]) => ({ value, label }),
                ),
              },
              {
                name: "interval",
                label: "Intervalo da frequência",
                value: "1",
                validate: integerError(1, 12),
              },
            ]}
            buildBody={(v) => ({
              starts_on: v.starts_on,
              frequency: v.frequency,
              interval: Number(v.interval),
              template: templatePayload(v, state.data.categories),
            })}
            onResult={(r) => {
              if (typeof r.public_id === "string")
                router.push(base + "/recurrences/" + r.public_id);
            }}
            onDone={() => {}}
          />
          {!state.data.rules.data.length && (
            <p>Nenhuma regra recorrente cadastrada.</p>
          )}
          <ul className="space-y-4">
            {state.data.rules.data.map((r) => (
              <li
                key={r.public_id}
                className="rounded border border-border p-4"
              >
                <Link
                  className="underline font-semibold"
                  href={base + "/recurrences/" + r.public_id}
                >
                  {r.template.description}
                </Link>
                <p>
                  {frequencyLabels[r.frequency]} · a cada {r.interval} · início{" "}
                  {formatDate(r.starts_on)} · {formatMoney(r.template.amount)} ·{" "}
                  {r.status === "active" ? "Ativa" : "Encerrada"}
                </p>
              </li>
            ))}
          </ul>
          <Pagination
            page={state.data.rules.meta.current_page}
            last={state.data.rules.meta.last_page}
            total={state.data.rules.meta.total}
            onPage={setPage}
          />
        </div>
      )}
    </PageContent>
  );
}
