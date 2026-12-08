"use client";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { Pagination } from "@shared/ui/pagination";
import Link from "next/link";
import { useCallback, useState } from "react";

import { useWorkspace } from "./workspace";
export function LifecycleHistory({
  kind,
  id,
}: {
  kind: "financial-commitments" | "economic-events";
  id: string;
}) {
  const { api, base } = useWorkspace();
  const [page, setPage] = useState(1);
  const load = useCallback(
    async (signal: AbortSignal) => ({
      revisions: await api.lifecycle.history(kind, id, page, signal),
      realizations:
        kind === "financial-commitments"
          ? await api.lifecycle.realizations(id, page, signal)
          : null,
    }),
    [api, kind, id, page],
  );
  const state = useFinancialQuery(load);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico e realizações</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {state.status !== "ready" ? (
          <p role={state.status === "error" ? "alert" : "status"}>
            {state.status === "error"
              ? financialError(state.error)
              : "Carregando histórico…"}{" "}
            <Button type="button" onClick={state.reload}>
              Recarregar
            </Button>
          </p>
        ) : (
          <>
            {state.data.realizations && (
              <>
                <h3 className="font-semibold">Realizações</h3>
                {!state.data.realizations.data.length && (
                  <p>Nenhuma realização registrada.</p>
                )}
                <ul className="space-y-3">
                  {state.data.realizations.data.map((r) => (
                    <li key={r.public_id}>
                      <Link
                        className="underline"
                        href={base + "/movements/" + r.movement_public_id}
                      >
                        {formatDate(r.effective_date)} — {formatMoney(r.amount)}{" "}
                        — {r.reversed ? "Estornada" : "Realizada"}
                      </Link>
                      <p className="break-all text-sm">
                        Realização: {r.public_id} · Autor: {r.created_by} ·
                        Registro: {r.created_at}
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="font-semibold">Auditoria</h3>
            {!state.data.revisions.data.length && (
              <p>Nenhuma revisão disponível.</p>
            )}
            <ul className="space-y-3">
              {state.data.revisions.data.map((r, i) => (
                <li
                  key={r.occurred_at + ":" + i}
                  className="break-words border-b border-border pb-3"
                >
                  <p>
                    {r.occurred_at} · Autor: {r.actor_public_id}
                  </p>
                  <p>
                    Operação: {String(r.after.operation ?? "Atualização")} ·
                    Motivo: {String(r.after.reason ?? "Não informado")}
                  </p>
                  <p>
                    Valor válido anterior:{" "}
                    {typeof r.before?.valid_amount === "string"
                      ? formatMoney(r.before.valid_amount)
                      : "—"}{" "}
                    · Atual:{" "}
                    {typeof r.after.valid_amount === "string"
                      ? formatMoney(r.after.valid_amount)
                      : "—"}
                  </p>
                </li>
              ))}
            </ul>
            <Pagination
              page={page}
              last={Math.max(
                state.data.revisions.meta.last_page,
                state.data.realizations?.meta.last_page ?? 1,
              )}
              total={
                state.data.revisions.meta.total +
                (state.data.realizations?.meta.total ?? 0)
              }
              onPage={setPage}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
