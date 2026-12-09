"use client";
import {
  allAccounts,
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
import { useCallback, useState } from "react";

import { ImportMappingEditor } from "./import-mapping";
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
  const [page, setPage] = useState(1);
  const load = useCallback(
    async (signal: AbortSignal) => ({
      batch: await api.planning.get(
        "batch",
        "imports/" + encodeURIComponent(id),
        {},
        signal,
      ),
      categories: await allCategories(api, signal),
      accounts: await allAccounts(api, signal),
      rows: await api.planning.list(
        "row",
        "imports/" + encodeURIComponent(id) + "/rows",
        { page },
        signal,
      ),
    }),
    [api, id, page],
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
            rows={state.data.rows.data}
            categories={state.data.categories}
            accounts={state.data.accounts}
            reload={state.reload}
          />
          <h2 className="heading-md">{state.data.batch.filename}</h2>
          <p>
            Versão {state.data.batch.version} · Estado:{" "}
            {state.data.batch.status}
          </p>
          <p>Colunas: {state.data.batch.columns.join(", ")}</p>
          <p>
            Linhas no lote:{" "}
            {Object.values(state.data.batch.counts).reduce((a, b) => a + b, 0)}.
            Revisar não cria lançamentos.
          </p>
          <Pagination
            page={state.data.rows.meta.current_page}
            last={state.data.rows.meta.last_page}
            total={state.data.rows.meta.total}
            onPage={setPage}
          />
        </div>
      )}
    </PageContent>
  );
}
