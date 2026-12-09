import type { FinancialCategory } from "@shared/financial/contracts";
import type { RecurrenceTemplate } from "@shared/financial/planning";
import {
  natureLabels,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";

import type { OperationField } from "../components/lifecycle-action";
export const dateError = (v: string) =>
  validCivilDate(v) ? undefined : "Informe uma data válida.";
export const integerError = (min: number, max: number) => (v: string) =>
  /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max
    ? undefined
    : "Informe um inteiro entre " + min + " e " + max + ".";
export function templateFields(
  categories: FinancialCategory[],
  template?: RecurrenceTemplate,
): OperationField[] {
  return [
    { name: "description", label: "Descrição", value: template?.description },
    {
      name: "amount",
      label: "Valor por ocorrência (BRL)",
      value: template?.amount,
      validate: (v) =>
        parseMoney(v) === v
          ? undefined
          : "Informe valor positivo com duas casas decimais.",
    },
    {
      name: "category_public_id",
      label: "Categoria e natureza",
      value: template?.category_public_id,
      options: categories
        .filter(
          (c) =>
            c.status === "active" &&
            (!template || c.nature === template.nature),
        )
        .map((c) => ({
          value: c.public_id,
          label: natureLabels[c.nature] + " — " + c.name,
        })),
    },
    {
      name: "due_days",
      label: "Dias entre competência e vencimento",
      value: String(template?.due_days ?? 0),
      validate: integerError(0, 366),
    },
  ];
}
export function templatePayload(
  values: Record<string, string>,
  categories: FinancialCategory[],
  nature?: string,
) {
  return {
    description: values.description,
    amount: values.amount,
    category_public_id: values.category_public_id,
    nature:
      nature ??
      categories.find((c) => c.public_id === values.category_public_id)?.nature,
    due_days: Number(values.due_days),
  };
}
