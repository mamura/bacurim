"use client";
import { financialError } from "@shared/financial/errors";
import { cents } from "@shared/financial/lifecycle";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  formatDate,
  formatMoney,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
import Link from "next/link";
import { useCallback, useState } from "react";

import { LifecycleAction } from "./lifecycle-action";
import { FinancialWorkspace, useWorkspace } from "./workspace";
const amountError = (v: string) =>
  parseMoney(v) === v
    ? undefined
    : "Informe valor positivo em centavos (ex.: 40.00).";
const dateError = (v: string) =>
  validCivilDate(v) ? undefined : "Informe uma data válida.";
export function CashPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base } = useWorkspace();
  const [page, setPage] = useState(1);
  const load = useCallback(
    async (signal: AbortSignal) => {
      const first = await api.accounts.list(
        { "filter[status]": "all", per_page: 100, sort: "name" },
        signal,
      );
      const accounts = [...first.data];
      for (let p = 2; p <= first.meta.last_page; p++)
        accounts.push(
          ...(
            await api.accounts.list(
              { "filter[status]": "all", per_page: 100, sort: "name", page: p },
              signal,
            )
          ).data,
        );
      const balances = await Promise.all(
        accounts.map((a) => api.lifecycle.balance(a.public_id, signal)),
      );
      const transfers = await api.lifecycle.transfers(page, signal);
      return { accounts, balances, transfers };
    },
    [api, page],
  );
  const state = useFinancialQuery(load);
  if (state.status !== "ready")
    return (
      <PageContent title="Caixa e transferências">
        <p role={state.status === "error" ? "alert" : "status"}>
          {state.status === "error"
            ? financialError(state.error)
            : "Carregando caixa…"}{" "}
          <Button onClick={state.reload}>Recarregar</Button>
        </p>
      </PageContent>
    );
  const { accounts, balances, transfers } = state.data;
  const active = accounts
    .filter((a) => a.status === "active")
    .map((a) => ({ value: a.public_id, label: a.name }));
  const complete =
    balances.length > 0 && balances.every((b) => b.balance !== null);
  const total = complete
    ? balances.reduce((sum, b) => sum + cents(b.balance!), BigInt(0))
    : null;
  const decimal = (v: bigint) => {
    const sign = v < BigInt(0) ? "-" : "";
    const digits = (v < BigInt(0) ? -v : v).toString().padStart(3, "0");
    return sign + digits.slice(0, -2) + "." + digits.slice(-2);
  };
  return (
    <PageContent
      title="Caixa e transferências"
      breadcrumbs={[{ label: "Financeiro", href: base }, { label: "Caixa" }]}
      description="Saldos derivados do ledger até a referência empresarial. Compromissos previstos não alteram o caixa."
    >
      <div className="space-y-6">
        <p role="status" className="heading-lg">
          Saldo consolidado:{" "}
          {total === null
            ? "Indisponível — há contas sem abertura confirmada."
            : formatMoney(decimal(total))}
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((a, i) => (
            <Card key={a.public_id}>
              <CardHeader>
                <CardTitle>
                  {a.name} — {a.status === "active" ? "Ativa" : "Inativa"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p>
                  {balances[i].balance === null
                    ? "Saldo indisponível"
                    : formatMoney(balances[i].balance!)}
                </p>
                <p>
                  Referência: {formatDate(balances[i].reference_date)} · Fonte:{" "}
                  {balances[i].source === "ledger"
                    ? "Ledger"
                    : "Abertura não confirmada"}
                </p>
                <Link
                  className="underline"
                  href={
                    base +
                    "/movements?" +
                    new URLSearchParams({
                      "filter[account_public_id]": a.public_id,
                    })
                  }
                >
                  Consultar histórico da conta
                </Link>
                {balances[i].balance === null && (
                  <LifecycleAction
                    label={"Confirmar abertura de " + a.name}
                    description="Abertura única e imutável. Informe o saldo inicial real, anterior ou igual ao primeiro movimento. Zero confirma a abertura sem movimento fictício."
                    path={
                      "financial-accounts/" + a.public_id + "/opening-balance"
                    }
                    fields={[
                      {
                        name: "amount",
                        label: "Valor de abertura (BRL)",
                        value: "0.00",
                        validate: (v) =>
                          v === "0.00" ? undefined : amountError(v),
                      },
                      {
                        name: "direction",
                        label: "Direção",
                        options: [
                          { value: "in", label: "Positiva / zero" },
                          { value: "out", label: "Negativa" },
                        ],
                      },
                      {
                        name: "effective_date",
                        label: "Data de abertura",
                        type: "date",
                        value: balances[i].reference_date,
                        validate: dateError,
                      },
                      { name: "reason", label: "Motivo e origem do saldo" },
                    ]}
                    onDone={state.reload}
                  />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        {active.length >= 2 ? (
          <LifecycleAction
            label="Transferir entre contas"
            description="Confirme origem e destino: a origem será debitada e o destino creditado pelo mesmo valor. O consolidado e o resultado econômico serão preservados. Tarifas devem ser registradas como despesa separada."
            path="financial-transfers"
            fields={[
              {
                name: "source_account_public_id",
                label: "Conta de origem",
                options: active,
              },
              {
                name: "destination_account_public_id",
                label: "Conta de destino",
                options: active,
              },
              {
                name: "amount",
                label: "Valor (BRL, ponto decimal)",
                validate: amountError,
              },
              {
                name: "effective_date",
                label: "Data efetiva",
                type: "date",
                value: balances[0]?.reference_date,
                validate: dateError,
              },
            ]}
            onDone={state.reload}
          />
        ) : (
          <p>Ative duas contas distintas para realizar uma transferência.</p>
        )}
        <h2 className="heading-md">Transferências registradas</h2>
        {!transfers.data.length && <p>Nenhuma transferência registrada.</p>}
        <ul className="space-y-3">
          {transfers.data.map((t) => (
            <li key={t.public_id}>
              <Link
                className="underline"
                href={base + "/transfers/" + t.public_id}
              >
                {formatDate(t.effective_date)} — {formatMoney(t.amount)} —{" "}
                {accounts.find(
                  (a) => a.public_id === t.source_account_public_id,
                )?.name ?? t.source_account_public_id}{" "}
                →{" "}
                {accounts.find(
                  (a) => a.public_id === t.destination_account_public_id,
                )?.name ?? t.destination_account_public_id}
              </Link>
            </li>
          ))}
        </ul>
        <Pagination
          page={transfers.meta.current_page}
          last={transfers.meta.last_page}
          total={transfers.meta.total}
          onPage={setPage}
        />
      </div>
    </PageContent>
  );
}
