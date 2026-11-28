import { expect, test } from "vitest";

import {
  eventPayload,
  initialEventValues,
  validateEvent,
} from "../../src/features/financial-management/model/event-form";
import type {
  EconomicEvent,
  FinancialCategory,
} from "../../src/shared/financial/contracts";
const category = {
  public_id: "cat",
  status: "active",
  nature: "income",
} as FinancialCategory;
test("valida categorias por natureza e estado sem confundir datas", () => {
  const values = {
    ...initialEventValues(),
    description: "Consultoria",
    amount: "123,45",
    competence: "2026-10-10",
    due: "2026-12-20",
    category: "cat",
  };
  expect(validateEvent(values, [category])).toEqual({});
  expect(eventPayload(values)).toMatchObject({
    amount: "123.45",
    competence_date: "2026-10-10",
    commitment: { due_date: "2026-12-20" },
    nature: "income",
    currency: "BRL",
  });
  expect(
    validateEvent({ ...values, nature: "cost" }, [category]),
  ).toHaveProperty("category");
  expect(
    validateEvent(values, [{ ...category, status: "inactive" }]),
  ).toHaveProperty("category");
});
test("preserva categoria histórica e múltiplos compromissos no PATCH", () => {
  const event = {
    public_id: "event",
    description: "Anterior",
    nature: "income",
    amount: "100.00",
    competence_date: "2026-01-01",
    category: { public_id: "old", status: "inactive" },
    version: 3,
    commitments: [{ due_date: "2026-02-01" }, { due_date: "2026-03-01" }],
  } as EconomicEvent;
  const values = { ...initialEventValues(event), description: "Atualizado" };
  expect(validateEvent(values, [], event)).toEqual({});
  expect(eventPayload(values, event)).toEqual({
    description: "Atualizado",
    competence_date: "2026-01-01",
    version: 3,
  });
});
test.each(["income", "cost", "expense"] as const)(
  "natureza %s permanece explícita",
  (nature) => {
    expect(
      eventPayload({
        ...initialEventValues(undefined, nature),
        description: "Registro",
        amount: "1,01",
        competence: "2026-01-01",
        due: "2026-02-01",
        category: "cat",
      }),
    ).toMatchObject({ nature, amount: "1.01" });
  },
);
