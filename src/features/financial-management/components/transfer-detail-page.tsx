"use client";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { FinancialWorkspace, useWorkspace } from "./workspace";
export function TransferDetailPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <Content id={id} />
    </FinancialWorkspace>
  );
}
function Content({ id }: { id: string }) {
  const { api, base } = useWorkspace();
  const load = useCallback(() => api.lifecycle.transfer(id), [api, id]);
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Transferência"
      breadcrumbs={[
        { label: "Caixa", href: base + "/cash" },
        { label: "Transferência" },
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
            {formatDate(state.data.effective_date)}
          </p>
          <p className="break-all">
            Origem: {state.data.source_account_public_id}
          </p>
          <p className="break-all">
            Destino: {state.data.destination_account_public_id}
          </p>
          <p className="break-all">
            Autor: {state.data.created_by} · Registro: {state.data.created_at}
          </p>
          <p>
            <Link
              className="underline"
              href={base + "/movements/" + state.data.out_movement_public_id}
            >
              Consultar débito da origem
            </Link>
          </p>
          <p>
            <Link
              className="underline"
              href={base + "/movements/" + state.data.in_movement_public_id}
            >
              Consultar crédito do destino
            </Link>
          </p>
          <p>
            Correção requer nova transferência explícita; as pernas originais
            permanecem no histórico.
          </p>
        </div>
      )}
    </PageContent>
  );
}
