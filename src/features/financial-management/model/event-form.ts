import type {
  EconomicEvent,
  EconomicNature,
  EventInput,
  EventUpdate,
  FinancialCategory,
} from "@shared/financial/contracts";
import { parseMoney, validCivilDate } from "@shared/financial/values";
export interface EventFormValues {
  description: string;
  nature: EconomicNature;
  amount: string;
  competence: string;
  category: string;
  due: string;
}
export function initialEventValues(
  event?: EconomicEvent,
  nature: EconomicNature = "income",
): EventFormValues {
  return {
    description: event?.description ?? "",
    nature: event?.nature ?? nature,
    amount: event?.amount.replace(".", ",") ?? "",
    competence: event?.competence_date ?? "",
    category: event?.category.public_id ?? "",
    due: event?.commitments[0]?.due_date ?? "",
  };
}
export function validateEvent(
  values: EventFormValues,
  categories: FinancialCategory[],
  event?: EconomicEvent,
) {
  const errors: Partial<Record<keyof EventFormValues, string>> = {};
  if (
    !values.description.trim() ||
    values.description.trim().length > 255 ||
    /[\u0000-\u001f\u007f]/.test(values.description)
  )
    errors.description = "Informe uma descrição válida de até 255 caracteres.";
  if ((!event || event.commitments.length === 1) && !parseMoney(values.amount))
    errors.amount =
      "Informe um valor positivo em reais, com até duas casas decimais. Não use separadores de milhar.";
  if (!validCivilDate(values.competence))
    errors.competence = "Informe uma data de competência válida.";
  if ((!event || event.commitments.length === 1) && !validCivilDate(values.due))
    errors.due = "Informe um vencimento válido.";
  const unchanged = event && event.category.public_id === values.category;
  if (
    !unchanged &&
    !categories.some(
      (c) =>
        c.public_id === values.category &&
        c.nature === values.nature &&
        c.status === "active",
    )
  )
    errors.category =
      "Selecione uma categoria ativa compatível com a natureza.";
  return errors;
}
export function eventPayload(
  values: EventFormValues,
  event?: EconomicEvent,
): EventInput | EventUpdate {
  const common = {
    description: values.description.trim(),
    competence_date: values.competence,
  };
  if (event)
    return {
      ...common,
      version: event.version,
      ...(values.category !== event.category.public_id
        ? { category_public_id: values.category }
        : {}),
      ...(event.commitments.length === 1
        ? {
            amount: parseMoney(values.amount)!,
            commitment: { due_date: values.due },
          }
        : {}),
    };
  return {
    ...common,
    nature: values.nature,
    amount: parseMoney(values.amount)!,
    currency: "BRL",
    category_public_id: values.category,
    commitment: { due_date: values.due },
  };
}
