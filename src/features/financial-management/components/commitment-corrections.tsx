"use client";
import type { FinancialCommitment } from "@shared/financial/contracts";
import { cents } from "@shared/financial/lifecycle";
import {
  formatMoney,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";

import { LifecycleAction } from "./lifecycle-action";
export function CommitmentCorrections({
  commitment: c,
  onDone,
}: {
  commitment: FinancialCommitment;
  onDone: () => void;
}) {
  if (c.status === "cancelled") return null;
  return (
    <div className="flex flex-wrap gap-3">
      <LifecycleAction
        label="Ajustar compromisso"
        description={
          "Original " +
          formatMoney(c.expected_amount) +
          "; realizado " +
          formatMoney(c.realized_amount) +
          ". O ajuste altera apenas o valor válido e o vencimento. O histórico e a competência serão preservados."
        }
        path={
          "financial-commitments/" +
          encodeURIComponent(c.public_id) +
          "/adjustments"
        }
        fixed={{ version: c.version }}
        fields={[
          {
            name: "valid_amount",
            label: "Novo valor válido (BRL, ponto decimal)",
            value: c.valid_amount,
            validate: (v) => {
              const value = parseMoney(v);
              return !value ||
                value !== v ||
                cents(value) < cents(c.realized_amount)
                ? "Informe valor positivo em centavos, não inferior ao realizado."
                : undefined;
            },
          },
          {
            name: "due_date",
            label: "Vencimento",
            type: "date",
            value: c.due_date,
            validate: (v) => (validCivilDate(v) ? undefined : "Data inválida."),
          },
          { name: "reason", label: "Motivo do ajuste" },
        ]}
        onDone={onDone}
      />
      <LifecycleAction
        label="Cancelar compromisso"
        description={
          "Será eliminado o pendente de " +
          formatMoney(c.pending_amount) +
          ". O realizado de " +
          formatMoney(c.realized_amount) +
          " e seus movimentos permanecerão no histórico."
        }
        path={
          "financial-commitments/" +
          encodeURIComponent(c.public_id) +
          "/cancellation"
        }
        fixed={{ version: c.version }}
        fields={[{ name: "reason", label: "Motivo do cancelamento" }]}
        onDone={onDone}
      />
    </div>
  );
}
