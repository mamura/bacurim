"use client";

import { categoryPath } from "@shared/financial/categories";
import type {
  EconomicEvent,
  EconomicNature,
  EventInput,
  EventUpdate,
  FinancialCategory,
} from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { natureLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button, buttonClassName } from "@shared/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@shared/ui/card";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { NativeSelect } from "@shared/ui/select";
import { CalendarClock, ClipboardList, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import type { EventFormValues } from "../model/event-form";
import {
  eventPayload,
  initialEventValues,
  validateEvent,
} from "../model/event-form";
import { useWorkspace } from "./workspace";

interface EventFormProps {
  categories: FinancialCategory[];
  event?: EconomicEvent;
  nature?: EconomicNature;
}

export function EventForm({
  categories,
  event,
  nature = "income",
}: EventFormProps) {
  const { api, base, canWrite } = useWorkspace();

  const router = useRouter();

  const errorSummaryId = useId();

  const [values, setValues] = useState(() => initialEventValues(event, nature));

  const [errors, setErrors] = useState<
    Partial<Record<keyof EventFormValues, string>>
  >({});

  useEffect(() => {
    if (Object.keys(errors).length) {
      document.getElementById(errorSummaryId)?.focus();
    }
  }, [errors, errorSummaryId]);

  const mutation = useMutation(() =>
    router.push(
      base + "/events" + (event ? "/" + event.public_id : "?saved=1"),
    ),
  );

  const categoryError =
    errors.category ?? mutation.fieldError("category_public_id");

  const eligible = categories.filter(
    (category) =>
      category.status === "active" && category.nature === values.nature,
  );

  const disabled = mutation.pending || mutation.blocked || !canWrite;

  const hasMultipleCommitments = Boolean(event && event.commitments.length > 1);

  const hasLockedCommitmentFields = Boolean(
    event && event.commitments.length !== 1,
  );

  function change<K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  return (
    <form
      aria-label="Dados do evento econômico"
      aria-busy={mutation.pending}
      className="space-y-4"
      noValidate
      onSubmit={(eventSubmit) => {
        eventSubmit.preventDefault();

        if (disabled) {
          return;
        }

        const found = validateEvent(values, categories, event);

        setErrors(found);

        if (Object.keys(found).length) {
          return;
        }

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
        <div
          id={errorSummaryId}
          tabIndex={-1}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-error"
        >
          <Alert variant="error">
            Revise os campos indicados antes de salvar.
          </Alert>
        </div>
      )}

      {mutation.error != null && (
        <Alert variant="error">{financialError(mutation.error)}</Alert>
      )}

      {/* Evento econômico */}

      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <ClipboardList
                size={18}
                aria-hidden="true"
                className="text-primary"
              />
              Evento econômico
            </span>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <fieldset disabled={disabled} className="min-w-0 space-y-4">
            <legend className="sr-only">Evento econômico</legend>

            <FormField
              label="Natureza econômica"
              error={errors.nature ?? mutation.fieldError("nature")}
            >
              {(fieldProps) => (
                <NativeSelect
                  {...fieldProps}
                  disabled={disabled || Boolean(event)}
                  value={values.nature}
                  onChange={(eventChange) =>
                    setValues((current) => ({
                      ...current,
                      nature: eventChange.target.value as EconomicNature,
                      category: "",
                    }))
                  }
                >
                  {Object.entries(natureLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>

            <FormField
              label="Descrição"
              required
              error={errors.description ?? mutation.fieldError("description")}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  disabled={disabled}
                  maxLength={255}
                  value={values.description}
                  onChange={(eventChange) =>
                    change("description", eventChange.target.value)
                  }
                />
              )}
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Valor (R$)"
                required
                error={errors.amount ?? mutation.fieldError("amount")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    disabled={disabled || hasLockedCommitmentFields}
                    inputMode="decimal"
                    value={values.amount}
                    placeholder="0,00"
                    onChange={(eventChange) =>
                      change("amount", eventChange.target.value)
                    }
                  />
                )}
              </FormField>

              <FormField
                label="Data de competência"
                required
                error={
                  errors.competence ?? mutation.fieldError("competence_date")
                }
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    disabled={disabled}
                    type="date"
                    value={values.competence}
                    onChange={(eventChange) =>
                      change("competence", eventChange.target.value)
                    }
                  />
                )}
              </FormField>
            </div>

            <FormField label="Categoria" required error={categoryError}>
              {(fieldProps) => (
                <NativeSelect
                  {...fieldProps}
                  disabled={disabled}
                  value={values.category}
                  onChange={(eventChange) =>
                    change("category", eventChange.target.value)
                  }
                >
                  {event?.category.status === "inactive" && (
                    <option value={event.category.public_id}>
                      {event.category.name}
                      {" (inativa · referência histórica)"}
                    </option>
                  )}

                  <option value="">Selecione uma categoria ativa</option>

                  {eligible.map((category) => (
                    <option key={category.public_id} value={category.public_id}>
                      {categoryPath(category, categories)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>

            {eligible.length === 0 && (
              <Alert variant="warning" title="Nenhuma categoria ativa">
                Nenhuma categoria ativa desta natureza.{" "}
                <Link
                  href={base + "/categories"}
                  className="font-medium underline underline-offset-4 focus-visible:outline-2"
                >
                  Gerenciar categorias
                </Link>
              </Alert>
            )}
          </fieldset>
        </CardContent>
      </Card>

      {hasMultipleCommitments && (
        <Alert variant="info" title="Múltiplos compromissos">
          Este evento possui múltiplos compromissos. Valor e vencimentos são
          preservados; você pode editar descrição, competência e classificação.
        </Alert>
      )}

      {/* Compromisso financeiro */}

      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex items-center gap-2">
              <CalendarClock
                size={18}
                aria-hidden="true"
                className="text-primary"
              />

              {event ? "Compromisso relacionado" : "Compromisso inicial"}
            </span>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <fieldset disabled={disabled} className="min-w-0 space-y-4">
            <legend className="sr-only">
              {event ? "Compromisso relacionado" : "Compromisso inicial"}
            </legend>

            {!hasLockedCommitmentFields && (
              <Alert variant="info">
                O valor {values.nature === "income" ? "a receber" : "a pagar"}{" "}
                será igual ao valor econômico. Este registro ainda não
                representa um{" "}
                {values.nature === "income" ? "recebimento" : "pagamento"}.
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Data de vencimento"
                required
                error={errors.due ?? mutation.fieldError("commitment.due_date")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    disabled={disabled || hasLockedCommitmentFields}
                    type="date"
                    value={values.due}
                    onChange={(eventChange) =>
                      change("due", eventChange.target.value)
                    }
                  />
                )}
              </FormField>
            </div>
          </fieldset>
        </CardContent>

        <CardFooter className="flex-wrap justify-end gap-2">
          <Link
            href={base + "/events"}
            className={buttonClassName({
              variant: "outline",
              color: "neutral",
              className: "hover:bg-background hover:border-text-secondary",
            })}
          >
            {mutation.blocked
              ? "Consultar registros antes de tentar novamente"
              : "Voltar aos eventos"}
          </Link>

          <Button
            type="submit"
            loading={mutation.pending}
            disabled={disabled || (eligible.length === 0 && !event)}
            startIcon={
              mutation.pending ? undefined : (
                <Save size={16} aria-hidden="true" />
              )
            }
          >
            {mutation.pending ? "Salvando..." : "Salvar evento"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
