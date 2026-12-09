"use client";
import { cents } from "@shared/financial/lifecycle";
import type { ImportBatch, ImportRow } from "@shared/financial/planning";
import { decimal } from "@shared/financial/planning";
import { formatMoney, parseMoney } from "@shared/financial/values";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";

import { LifecycleAction } from "./lifecycle-action";
export function ImportConfirmation({
  batch,
  rows,
  reload,
}: {
  batch: ImportBatch;
  rows: ImportRow[];
  reload: () => void;
}) {
  const eligible = rows.filter(
    (r) =>
      r.status === "ready" && (!r.possible_duplicate || r.accept_duplicate),
  );
  const total = eligible.reduce(
    (sum, r) =>
      sum +
      (parseMoney(r.candidate?.amount ?? "")
        ? cents(parseMoney(r.candidate!.amount)!)
        : BigInt(0)),
    BigInt(0),
  );
  const cash = eligible.filter(
    (r) => r.candidate?.account_public_id && r.candidate?.effective_date,
  ).length;
  const confirmed = rows.filter((r) => r.status === "confirmed").length;
  const remaining = rows.length - confirmed;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Impacto e resultado da importação</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p role="status">
          Confirmadas: {confirmed}. Restantes para revisão: {remaining}.
          Elegíveis para esta confirmação: {eligible.length}.
        </p>
        {confirmed > 0 && (
          <p>
            Os lançamentos confirmados permanecem vinculados às linhas. Consulte
            seus links na prévia; corrigir fatos confirmados usa as operações
            financeiras próprias.
          </p>
        )}
        {eligible.length > 0 ? (
          <>
            <p>
              Serão solicitados {eligible.length} eventos, no total de{" "}
              {formatMoney(decimal(total))}. {cash} linhas solicitam realização
              integral na conta e data informadas; as demais criam somente
              compromissos. Linhas inválidas ou duplicatas sem autorização
              permanecerão para revisão. A API revalidará as referências antes
              de gravar.
            </p>
            <LifecycleAction
              label="Confirmar linhas elegíveis"
              description={
                "Confirme a criação de " +
                eligible.length +
                " eventos candidatos, total " +
                formatMoney(decimal(total)) +
                ", com " +
                cash +
                " realizações integrais solicitadas. Os fatos confirmados não poderão ser remapeados como novos registros."
              }
              path={"imports/" + batch.public_id + "/confirmation"}
              fixed={{ version: batch.version }}
              onDone={reload}
            />
          </>
        ) : remaining > 0 ? (
          <p>Corrija e revise as linhas pendentes antes de confirmar.</p>
        ) : (
          <p>
            Importação concluída: todas as linhas foram confirmadas pelo
            backend.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
