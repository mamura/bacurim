"use client";
import type { Source } from "@shared/financial/planning";
import { isUuid } from "@shared/financial/planning";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { Pagination } from "@shared/ui/pagination";
import Link from "next/link";
import { useCallback, useState } from "react";

import { movementLabels } from "./movements-page";
import { QueryNotice } from "./query-notice";
import { useWorkspace } from "./workspace";
export function SourceLinks({
  source,
  mode,
  returnTo,
}: {
  source: Source;
  mode: "result" | "cash" | "forecast";
  returnTo: string;
}) {
  const { base } = useWorkspace();
  const href =
    mode === "result" && isUuid(source.public_id)
      ? base + "/events/" + source.public_id
      : mode === "cash" && isUuid(source.public_id)
        ? base + "/movements/" + source.public_id
        : source.source_kind === "recurrence_preview" &&
            isUuid(source.recurrence_public_id)
          ? base + "/recurrences/" + source.recurrence_public_id
          : source.source_kind === "posted_movement" && isUuid(source.public_id)
            ? base + "/movements/" + source.public_id
            : source.source_kind === "commitment" && isUuid(source.public_id)
              ? base + "/commitments/" + source.public_id
              : undefined;
  return (
    <div className="flex flex-wrap gap-4">
      {href && (
        <Link
          className="underline"
          href={href + "?returnTo=" + encodeURIComponent(returnTo)}
        >
          Consultar origem
        </Link>
      )}
      {isUuid(source.batch_public_id) && (
        <Link
          className="underline"
          href={base + "/imports/" + source.batch_public_id}
        >
          Consultar lote de importação
        </Link>
      )}
      {isUuid(source.recurrence_public_id) &&
        source.source_kind !== "recurrence_preview" && (
          <Link
            className="underline"
            href={base + "/recurrences/" + source.recurrence_public_id}
          >
            Consultar regra recorrente
          </Link>
        )}
    </div>
  );
}
export function ReportSources({
  mode,
  query,
}: {
  mode: "result" | "cash";
  query: Record<string, string>;
}) {
  const { api, base } = useWorkspace();
  const [page, setPage] = useState(1);
  const key = JSON.stringify(query);
  const load = useCallback(
    (signal: AbortSignal) =>
      api.planning.list(
        "source",
        "reports/" +
          (mode === "result" ? "financial-result" : "cash-flow") +
          "/sources",
        { ...JSON.parse(key), page },
        signal,
      ),
    [api, key, page, mode],
  );
  const state = useFinancialQuery(load);
  const returnTo = base + "/reports/" + mode + "?" + new URLSearchParams(query);
  return (
    <section className="space-y-4" aria-label="Origens do período">
      <h2 className="heading-md">Origens do período</h2>
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <>
          {!state.data.data.length && <p>Nenhuma origem neste recorte.</p>}
          <ul className="space-y-4">
            {state.data.data.map((source, i) => (
              <li
                key={source.public_id ?? i}
                className="rounded border border-border p-4 space-y-2"
              >
                <p className="font-semibold">
                  {source.description ??
                    (source.origin &&
                      movementLabels[
                        source.origin as keyof typeof movementLabels
                      ]) ??
                    "Movimento financeiro"}
                </p>
                <p>
                  {formatMoney(source.amount!)} ·{" "}
                  {formatDate(
                    source.competence_date ?? source.effective_date ?? "",
                  )}{" "}
                  ·{" "}
                  {source.origin === "transfer"
                    ? "Transferência interna"
                    : source.origin === "import"
                      ? "Importado"
                      : source.origin === "recurrence"
                        ? "Recorrência"
                        : (source.nature ?? source.direction ?? "Caixa")}
                </p>
                <SourceLinks source={source} mode={mode} returnTo={returnTo} />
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
    </section>
  );
}
