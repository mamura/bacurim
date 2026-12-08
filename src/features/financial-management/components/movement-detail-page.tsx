"use client";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { movementLabels } from "./movements-page";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function MovementDetailPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <Content id={id} />
    </FinancialWorkspace>
  );
}
function Content({ id }: { id: string }) {
  const { api, base } = useWorkspace();
  const load = useCallback(() => api.lifecycle.movement(id), [api, id]);
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Detalhes do movimento"
      breadcrumbs={[
        { label: "Movimentações", href: base + "/movements" },
        { label: "Detalhes" },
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
        <Card>
          <CardContent className="space-y-4">
            <dl className="grid gap-4 sm:grid-cols-2">
              {Object.entries({
                Tipo: movementLabels[state.data.origin],
                Direção: state.data.direction === "in" ? "Entrada" : "Saída",
                Valor: formatMoney(state.data.amount),
                "Data efetiva": formatDate(state.data.effective_date),
                Conta: state.data.account_public_id,
                Autor: state.data.created_by,
                Registro: state.data.created_at,
                Motivo: state.data.reason ?? "Não informado",
              }).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className="break-all font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="break-all">Identificador: {state.data.public_id}</p>
            <p className="break-all">Origem: {state.data.source_public_id}</p>
            {(state.data.origin === "receipt" ||
              state.data.origin === "payment") && (
              <Link
                className="underline"
                href={base + "/realizations/" + state.data.source_public_id}
              >
                Consultar realização e compromisso
              </Link>
            )}
            {state.data.origin === "transfer" && (
              <Link
                className="underline"
                href={base + "/transfers/" + state.data.source_public_id}
              >
                Consultar as duas pernas da transferência
              </Link>
            )}
            {state.data.reverses_public_id && (
              <Link
                className="underline"
                href={base + "/movements/" + state.data.reverses_public_id}
              >
                Consultar movimento original
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </PageContent>
  );
}
