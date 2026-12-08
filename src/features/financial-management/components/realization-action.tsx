"use client";
import type { FinancialCommitment } from "@shared/financial/contracts";
import { cents } from "@shared/financial/lifecycle";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  formatMoney,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";
import { useCallback } from "react";

import { LifecycleAction } from "./lifecycle-action";
import { useWorkspace } from "./workspace";

export function RealizationAction({
  commitment,
  onDone,
}: {
  commitment: FinancialCommitment;
  onDone: () => void;
}) {
  const { api, canWrite } = useWorkspace();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const first = await api.accounts.list(
        { "filter[status]": "active", per_page: 100 },
        signal,
      );
      const rows = [...first.data];
      for (let page = 2; page <= first.meta.last_page; page++)
        rows.push(
          ...(
            await api.accounts.list(
              { "filter[status]": "active", per_page: 100, page },
              signal,
            )
          ).data,
        );
      return rows;
    },
    [api],
  );
  const state = useFinancialQuery(load);
  if (
    !canWrite ||
    commitment.status === "cancelled" ||
    cents(commitment.pending_amount) === BigInt(0)
  )
    return null;
  if (state.status !== "ready")
    return (
      <p role="status">
        {state.status === "loading"
          ? "Carregando contas elegíveis…"
          : "Não foi possível carregar as contas."}{" "}
        <button type="button" onClick={state.reload}>
          Recarregar contas
        </button>
      </p>
    );
  if (!state.data.length)
    return (
      <p>Cadastre ou ative uma conta financeira para registrar a realização.</p>
    );
  const receipt = commitment.nature === "receivable";
  return (
    <LifecycleAction
      label={receipt ? "Registrar recebimento" : "Registrar pagamento"}
      description={
        (receipt
          ? "Será registrada uma entrada de caixa. Pendente: "
          : "Será registrada uma saída de caixa. Pendente: ") +
        formatMoney(commitment.pending_amount) +
        ". A competência será preservada."
      }
      path={
        "financial-commitments/" +
        encodeURIComponent(commitment.public_id) +
        (receipt ? "/receipts" : "/payments")
      }
      fixed={{ version: commitment.version }}
      pendingAmount={commitment.pending_amount}
      fields={[
        {
          name: "account_public_id",
          label: receipt ? "Conta de crédito" : "Conta de débito",
          options: state.data.map((a) => ({
            value: a.public_id,
            label: a.name,
          })),
        },
        {
          name: "amount",
          label: "Valor (BRL, use ponto decimal)",
          value: commitment.pending_amount,
          validate: (v) => {
            const money = parseMoney(v);
            return !money ||
              money !== v ||
              cents(money) > cents(commitment.pending_amount)
              ? "Informe valor positivo em centavos, até o saldo pendente (ex.: 40.00)."
              : undefined;
          },
        },
        {
          name: "effective_date",
          label: "Data efetiva",
          type: "date",
          value: commitment.reference_date,
          validate: (v) =>
            validCivilDate(v) ? undefined : "Informe uma data válida.",
        },
      ]}
      onDone={onDone}
    />
  );
}
