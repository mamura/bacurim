"use client";
import type { FinancialCategory } from "@shared/financial/contracts";
import type { Recurrence } from "@shared/financial/planning";

import {
  dateError,
  templateFields,
  templatePayload,
} from "../model/recurrence-fields";
import { LifecycleAction } from "./lifecycle-action";
export function RecurrenceActions({
  rule,
  categories,
  reload,
}: {
  rule: Recurrence;
  categories: FinancialCategory[];
  reload: () => void;
}) {
  if (rule.status !== "active")
    return (
      <p>
        Regra encerrada. As ocorrências anteriores continuam consultáveis e não
        serão canceladas automaticamente.
      </p>
    );
  return (
    <div className="flex flex-wrap gap-3">
      <LifecycleAction
        label="Alterar atuais e futuras"
        description="O corte inclui a data informada. A API altera somente ocorrências elegíveis; se houver realização ou outro fato protegido no intervalo, recusará o lote inteiro. Para mudar uma única ocorrência, abra seu evento na lista abaixo."
        path={"recurrences/" + rule.public_id + "/changes"}
        fields={[
          ...templateFields(categories, rule.template),
          {
            name: "from_date",
            label: "Alterar a partir de (inclusive)",
            type: "date",
            validate: dateError,
          },
          { name: "reason", label: "Motivo da alteração" },
        ]}
        buildBody={(v) => ({
          version: rule.version,
          from_date: v.from_date,
          reason: v.reason,
          template: templatePayload(v, categories, rule.template.nature),
        })}
        onDone={reload}
      />
      <LifecycleAction
        label="Encerrar recorrência"
        description="Nenhuma nova ocorrência será gerada. Todos os eventos e compromissos já materializados serão preservados; cancelar uma ocorrência exige ação própria e explícita."
        path={"recurrences/" + rule.public_id + "/termination"}
        fixed={{ version: rule.version }}
        onDone={reload}
      />
    </div>
  );
}
