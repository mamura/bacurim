"use client";
import {
  allAccounts,
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { ApiError } from "@shared/http";
import { PageContent } from "@shared/ui/page-content";
import { useCallback } from "react";

import { importStatusLabels } from "../model/import-fields";
import { ImportConfirmation } from "./import-confirmation";
import { ImportMappingEditor } from "./import-mapping";
import { ImportPreview } from "./import-preview";
import { QueryNotice } from "./query-notice";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function ImportBatchPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <Content id={id} />
    </FinancialWorkspace>
  );
}
function Content({ id }: { id: string }) {
  const { api, base } = useWorkspace();

  const load = useCallback(
    async (signal: AbortSignal) => {
      const batch = await api.planning.get(
        "batch",
        "imports/" + encodeURIComponent(id),
        {},
        signal,
      );
      const [first, categories, accounts] = await Promise.all([
        api.planning.list(
          "row",
          "imports/" + encodeURIComponent(id) + "/rows",
          { per_page: 100 },
          signal,
        ),
        allCategories(api, signal),
        allAccounts(api, signal),
      ]);
      const rows = [...first.data];
      if (first.meta.last_page > 10) throw new ApiError("invalid-response");
      for (let page = 2; page <= first.meta.last_page; page++)
        rows.push(
          ...(
            await api.planning.list(
              "row",
              "imports/" + encodeURIComponent(id) + "/rows",
              { page, per_page: 100 },
              signal,
            )
          ).data,
        );
      const latest = await api.planning.get(
        "batch",
        "imports/" + encodeURIComponent(id),
        {},
        signal,
      );
      if (latest.version !== batch.version)
        throw new ApiError("http", {
          status: 409,
          code: "import.concurrent_update",
        });
      return { batch, rows, categories, accounts };
    },
    [api, id],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Revisar importação"
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Importação", href: base + "/imports" },
        { label: "Lote" },
      ]}
    >
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <div className="space-y-4">
          <ImportMappingEditor
            key={state.data.batch.version}
            batch={state.data.batch}
            rows={state.data.rows}
            categories={state.data.categories}
            accounts={state.data.accounts}
            reload={state.reload}
          />
          <h2 className="heading-md">{state.data.batch.filename}</h2>
          <p>
            Versão {state.data.batch.version} · Estado:{" "}
            {importStatusLabels[state.data.batch.status] ??
              state.data.batch.status}
          </p>
          <p>Colunas: {state.data.batch.columns.join(", ")}</p>
          <p>
            Linhas no lote:{" "}
            {Object.values(state.data.batch.counts).reduce((a, b) => a + b, 0)}.
            Revisar não cria lançamentos.
          </p>
          {state.data.batch.mapping && (
            <ImportConfirmation
              batch={state.data.batch}
              rows={state.data.rows}
              reload={state.reload}
            />
          )}
          <ImportPreview
            batch={state.data.batch}
            rows={state.data.rows}
            categories={state.data.categories}
            accounts={state.data.accounts}
            reload={state.reload}
          />
        </div>
      )}
    </PageContent>
  );
}
