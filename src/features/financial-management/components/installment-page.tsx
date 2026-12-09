"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  commitmentStatusLabels,
  formatDate,
  formatMoney,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { LifecycleAction } from "./lifecycle-action";
import { QueryNotice } from "./query-notice";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function InstallmentPage({ id }: { id: string }) {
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
      const schedule = await api.planning.get(
        "schedule",
        "installment-schedules/" + encodeURIComponent(id),
        {},
        signal,
      );
      const commitments = await Promise.all(
        schedule.parts.map((p) => api.commitments.get(p.commitment_public_id)),
      );
      return { schedule, commitments };
    },
    [api, id],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Parcelamento"
      description="Plano original e situação atual. Realizações históricas, inclusive estornadas, protegem a parcela contra redistribuição."
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Parcelamento" },
      ]}
    >
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <div className="space-y-4">
          <Link
            className="underline"
            href={base + "/events/" + state.data.schedule.event_public_id}
          >
            Consultar evento econômico de origem
          </Link>
          {state.data.schedule.parts.map((p, i) => {
            const c = state.data.commitments[i];
            return (
              <Card key={p.commitment_public_id}>
                <CardHeader>
                  <CardTitle>Parcela {p.sequence}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p>
                    Original: {formatMoney(p.original_amount)} · Vencimento
                    original: {formatDate(p.original_due_date)}
                  </p>
                  <p>
                    Válido: {formatMoney(c.valid_amount)} · Realizado:{" "}
                    {formatMoney(c.realized_amount)} · Pendente:{" "}
                    {formatMoney(c.pending_amount)}
                  </p>
                  <p>
                    {commitmentStatusLabels[c.status]} ·{" "}
                    {c.temporal_status === "overdue"
                      ? "Vencida"
                      : c.temporal_status === "upcoming"
                        ? "A vencer"
                        : "Sem pendência ativa"}{" "}
                    · Vencimento atual: {formatDate(c.due_date)}
                  </p>
                  <Link
                    className="underline"
                    href={base + "/commitments/" + c.public_id}
                  >
                    Consultar parcela, realizações e auditoria
                  </Link>
                  {p.has_realizations ? (
                    <p>
                      Parcela protegida por histórico de realização. Use as
                      operações corretivas do compromisso.
                    </p>
                  ) : (
                    c.status !== "cancelled" && (
                      <LifecycleAction
                        label={"Ajustar parcela " + p.sequence}
                        description="Somente esta parcela elegível terá valor válido e vencimento alterados. O plano original e as demais parcelas permanecerão no histórico."
                        path={"installment-schedules/" + id + "/changes"}
                        fields={[
                          {
                            name: "valid_amount",
                            label: "Valor válido",
                            value: c.valid_amount,
                            validate: (v) =>
                              parseMoney(v) === v
                                ? undefined
                                : "Informe valor positivo com duas casas decimais.",
                          },
                          {
                            name: "due_date",
                            label: "Vencimento",
                            type: "date",
                            value: c.due_date,
                            validate: (v) =>
                              validCivilDate(v)
                                ? undefined
                                : "Informe data válida.",
                          },
                          { name: "reason", label: "Motivo" },
                        ]}
                        buildBody={(v) => ({
                          reason: v.reason,
                          parts: [
                            {
                              commitment_public_id: c.public_id,
                              version: c.version,
                              valid_amount: v.valid_amount,
                              due_date: v.due_date,
                            },
                          ],
                        })}
                        onDone={state.reload}
                      />
                    )
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PageContent>
  );
}
