"use client";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  formatDate,
  formatMoney,
  validCivilDate,
} from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { LifecycleAction } from "./lifecycle-action";
import { movementLabels } from "./movements-page";
import { ReportReturn } from "./report-return";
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
  const load = useCallback(async () => {
    const movement = await api.lifecycle.movement(id);
    const realization =
      movement.origin === "receipt" || movement.origin === "payment"
        ? await api.lifecycle.realization(movement.source_public_id)
        : null;
    const linked =
      movement.origin === "reversal"
        ? null
        : await api.lifecycle.movements({
            "filter[source_public_id]": movement.public_id,
            per_page: 100,
            sort: "effective_date",
          });
    return {
      ...movement,
      realization,
      corrections:
        linked?.data.filter(
          (m) => m.reverses_public_id === movement.public_id,
        ) ?? [],
    };
  }, [api, id]);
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
            <ReportReturn />
            {state.data.realization && !state.data.realization.reversed && (
              <LifecycleAction
                label="Estornar movimento"
                description={
                  "Será criado um movimento oposto de " +
                  formatMoney(state.data.amount) +
                  " na mesma conta, preservando o original e reabrindo a parcela elegível do compromisso. Para substituir, registre uma nova realização após o estorno."
                }
                path={
                  "financial-movements/" +
                  encodeURIComponent(state.data.public_id) +
                  "/reversal"
                }
                fields={[
                  {
                    name: "effective_date",
                    label: "Data efetiva do estorno",
                    type: "date",
                    value: state.data.effective_date,
                    validate: (v) =>
                      validCivilDate(v)
                        ? undefined
                        : "Informe uma data válida.",
                  },
                  { name: "reason", label: "Motivo do estorno" },
                ]}
                onDone={state.reload}
              />
            )}
            {state.data.realization?.reversed && (
              <p role="status">
                Realização estornada. O original foi preservado.
              </p>
            )}
            {state.data.corrections.map((m) => (
              <p key={m.public_id}>
                <Link
                  className="underline"
                  href={base + "/movements/" + m.public_id}
                >
                  Consultar estorno — {formatDate(m.effective_date)} —{" "}
                  {formatMoney(m.amount)}
                </Link>
              </p>
            ))}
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
