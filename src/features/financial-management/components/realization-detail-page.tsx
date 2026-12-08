"use client";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { FinancialWorkspace, useWorkspace } from "./workspace";
export function RealizationDetailPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <Content id={id} />
    </FinancialWorkspace>
  );
}
function Content({ id }: { id: string }) {
  const { api, base } = useWorkspace();
  const load = useCallback(() => api.lifecycle.realization(id), [api, id]);
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Realização"
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Realização" },
      ]}
    >
      {state.status !== "ready" ? (
        <p role={state.status === "error" ? "alert" : "status"}>
          {state.status === "error"
            ? financialError(state.error)
            : "Carregando…"}{" "}
          <Button onClick={state.reload}>Recarregar</Button>
        </p>
      ) : (
        <div className="space-y-4">
          <p>
            {formatMoney(state.data.amount)} ·{" "}
            {formatDate(state.data.effective_date)} ·{" "}
            {state.data.reversed ? "Estornada" : "Realizada"}
          </p>
          <p className="break-all">
            Autor: {state.data.created_by} · Registro: {state.data.created_at}
          </p>
          <p>
            <Link
              className="underline"
              href={base + "/commitments/" + state.data.commitment_public_id}
            >
              Consultar compromisso
            </Link>
          </p>
          <p>
            <Link
              className="underline"
              href={base + "/movements/" + state.data.movement_public_id}
            >
              Consultar movimento de caixa
            </Link>
          </p>
        </div>
      )}
    </PageContent>
  );
}
