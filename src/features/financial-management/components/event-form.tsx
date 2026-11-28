"use client";
import { categoryPath } from "@shared/financial/categories";
import type {
  EconomicEvent,
  EconomicNature,
  EventInput,
  EventUpdate,
  FinancialCategory,
} from "@shared/financial/contracts";
import { natureLabels } from "@shared/financial/values";
import { Button } from "bacurim-ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import type { EventFormValues } from "../model/event-form";
import {
  eventPayload,
  initialEventValues,
  validateEvent,
} from "../model/event-form";
import { Failure, Field, linkStyle, SelectField } from "./presentation";
import { useWorkspace } from "./workspace";
export function EventForm({
  categories,
  event,
  nature = "income",
}: {
  categories: FinancialCategory[];
  event?: EconomicEvent;
  nature?: EconomicNature;
}) {
  const { api, base, canWrite } = useWorkspace();
  const router = useRouter();
  const [values, setValues] = useState(() => initialEventValues(event, nature));
  const [errors, setErrors] = useState<
    Partial<Record<keyof EventFormValues, string>>
  >({});
  useEffect(() => {
    if (Object.keys(errors).length)
      document.getElementById("event-errors")?.focus();
  }, [errors]);
  const mutation = useMutation(() =>
    router.push(
      base + "/events" + (event ? "/" + event.public_id : "?saved=1"),
    ),
  );
  const categoryError =
    errors.category ?? mutation.fieldError("category_public_id");
  const eligible = categories.filter(
    (c) => c.status === "active" && c.nature === values.nature,
  );
  function change<K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) {
    setValues((v) => ({ ...v, [key]: value }));
  }
  return (
    <form
      aria-label="Dados do evento econômico"
      className="space-y-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const found = validateEvent(values, categories, event);
        setErrors(found);
        if (Object.keys(found).length) {
          return;
        }
        if (canWrite)
          void mutation.run(() =>
            event
              ? api.events.update(
                  event.public_id,
                  eventPayload(values, event) as EventUpdate,
                )
              : api.events.create(eventPayload(values) as EventInput),
          );
      }}
    >
      {Object.keys(errors).length > 0 && (
        <p id="event-errors" role="alert" tabIndex={-1}>
          Revise os campos indicados antes de salvar.
        </p>
      )}
      {mutation.error != null && <Failure error={mutation.error} />}
      <fieldset
        disabled={mutation.pending || mutation.blocked || !canWrite}
        className="space-y-4 rounded border border-border bg-white p-5"
      >
        <legend className="px-2 font-semibold">Evento econômico</legend>
        <SelectField
          disabled={Boolean(event)}
          label="Natureza econômica"
          value={values.nature}
          onChange={(e) =>
            setValues({
              ...values,
              nature: e.target.value as EconomicNature,
              category: "",
            })
          }
        >
          {Object.entries(natureLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </SelectField>
        <Field
          label="Descrição"
          required
          maxLength={255}
          value={values.description}
          onChange={(e) => change("description", e.target.value)}
          error={errors.description ?? mutation.fieldError("description")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            disabled={Boolean(event && event.commitments.length !== 1)}
            label="Valor (R$)"
            required
            inputMode="decimal"
            value={values.amount}
            placeholder="0,00"
            onChange={(e) => change("amount", e.target.value)}
            error={errors.amount ?? mutation.fieldError("amount")}
          />
          <Field
            label="Data de competência"
            required
            type="date"
            value={values.competence}
            onChange={(e) => change("competence", e.target.value)}
            error={errors.competence ?? mutation.fieldError("competence_date")}
          />
        </div>
        <SelectField
          label="Categoria"
          required
          value={values.category}
          onChange={(e) => change("category", e.target.value)}
          aria-invalid={Boolean(categoryError)}
          aria-describedby={categoryError ? "event-category-error" : undefined}
        >
          {event?.category.status === "inactive" && (
            <option value={event.category.public_id}>
              {event.category.name} (inativa · referência histórica)
            </option>
          )}
          <option value="">Selecione uma categoria ativa</option>
          {eligible.map((c) => (
            <option key={c.public_id} value={c.public_id}>
              {categoryPath(c, categories)}
            </option>
          ))}
        </SelectField>
        {categoryError && (
          <p id="event-category-error" className="text-danger">
            {categoryError}
          </p>
        )}
        {eligible.length === 0 && (
          <p>
            Nenhuma categoria ativa desta natureza.{" "}
            <Link className={linkStyle} href={base + "/categories"}>
              Gerenciar categorias
            </Link>
          </p>
        )}
      </fieldset>
      {event && event.commitments.length > 1 && (
        <p>
          Este evento possui múltiplos compromissos. Valor e vencimentos são
          preservados; você pode editar descrição, competência e classificação.
        </p>
      )}
      <fieldset
        disabled={mutation.pending || mutation.blocked || !canWrite}
        className="space-y-4 rounded border border-border bg-white p-5"
      >
        <legend className="px-2 font-semibold">
          {event ? "Compromisso relacionado" : "Compromisso inicial"}
        </legend>
        <p>
          O valor {values.nature === "income" ? "a receber" : "a pagar"} será
          igual ao valor econômico. Este registro ainda não representa um{" "}
          {values.nature === "income" ? "recebimento" : "pagamento"}.
        </p>
        <Field
          disabled={Boolean(event && event.commitments.length !== 1)}
          label="Data de vencimento"
          required
          type="date"
          value={values.due}
          onChange={(e) => change("due", e.target.value)}
          error={errors.due ?? mutation.fieldError("commitment.due_date")}
        />
      </fieldset>
      <div className="flex flex-wrap gap-4">
        <Button
          type="submit"
          disabled={
            mutation.pending ||
            mutation.blocked ||
            !canWrite ||
            (eligible.length === 0 && !event)
          }
        >
          {mutation.pending ? "Salvando..." : "Salvar evento"}
        </Button>
        <Link className={linkStyle} href={base + "/events"}>
          {mutation.blocked
            ? "Consultar registros antes de tentar novamente"
            : "Voltar aos eventos"}
        </Link>
      </div>
    </form>
  );
}
