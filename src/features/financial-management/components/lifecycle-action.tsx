"use client";
import { financialError } from "@shared/financial/errors";
import { cents } from "@shared/financial/lifecycle";
import { formatMoney, parseMoney } from "@shared/financial/values";
import { ApiError } from "@shared/http";
import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@shared/ui/dialog";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { NativeSelect } from "@shared/ui/select";
import { useEffect, useRef, useState } from "react";

import { useWorkspace } from "./workspace";

export interface OperationField {
  name: string;
  required?: boolean;
  label: string;
  type?: "text" | "date";
  value?: string;
  options?: { value: string; label: string }[];
  validate?: (v: string) => string | undefined;
}
export function LifecycleAction({
  label,
  description,
  path,
  fields = [],
  fixed = {},
  onDone,
  pendingAmount,
  onResult,
  buildBody,
  method,
}: {
  label: string;
  description: string;
  path: string;
  fields?: OperationField[];
  fixed?: Record<string, unknown>;
  onResult?: (result: Record<string, unknown>) => void;
  buildBody?: (values: Record<string, string>) => Record<string, unknown>;
  method?: "POST" | "PATCH";
  onDone: () => void;
  pendingAmount?: string;
}) {
  const { api, canWrite, notify } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [conflict, setConflict] = useState(false);
  const guard = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const intent = useRef<{
    key: string;
    body: Record<string, unknown>;
  } | null>(null);
  const notice = useRef<HTMLParagraphElement>(null);
  if (!canWrite) return null;
  const reset = () => {
    setValues(Object.fromEntries(fields.map((f) => [f.name, f.value ?? ""])));
    setErrors({});
    setMessage("");
    setUncertain(false);
    setConflict(false);
    intent.current = null;
  };
  async function submit() {
    if (guard.current) return;
    if (!intent.current) {
      const next: Record<string, string> = {};
      for (const f of fields) {
        const error = !values[f.name]?.trim()
          ? f.required === false
            ? undefined
            : "Preencha este campo."
          : f.validate?.(values[f.name]);
        if (error) next[f.name] = error;
      }
      if (
        values.source_account_public_id &&
        values.source_account_public_id === values.destination_account_public_id
      )
        next.destination_account_public_id =
          "Escolha uma conta diferente da origem.";
      setErrors(next);
      if (Object.keys(next).length) {
        setMessage("Revise os campos indicados.");
        requestAnimationFrame(() => notice.current?.focus());
        return;
      }
      intent.current = {
        key: crypto.randomUUID(),
        body: buildBody ? buildBody(values) : { ...fixed, ...values },
      };
    }
    guard.current = true;
    setBusy(true);
    setMessage("");
    try {
      const result = await api.lifecycle.write(
        path,
        intent.current.body,
        intent.current.key,
        method,
      );
      if (!mounted.current) return;
      intent.current = null;
      setOpen(false);
      notify(label + ": operação confirmada. Dados atualizados com a API.");
      onResult?.(result);
      onDone();
    } catch (error) {
      if (!mounted.current) return;
      const unknown =
        !(error instanceof ApiError) ||
        ["network", "timeout", "invalid-response", "cancelled"].includes(
          error.kind,
        ) ||
        (error.status ?? 0) >= 500;
      setUncertain(unknown);
      setConflict(!unknown);
      setMessage(
        unknown
          ? "Resultado ainda não confirmado. Repita a mesma operação para recuperar sua resposta; os campos e a chave foram preservados."
          : financialError(error),
      );
      if (error instanceof ApiError)
        setErrors(
          Object.fromEntries(
            Object.entries(error.fieldErrors).map(([k, v]) => [k, v.join(" ")]),
          ),
        );
      requestAnimationFrame(() => notice.current?.focus());
    } finally {
      guard.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (busy) return;
        if (value && !uncertain) reset();
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent
        closeOnEscape={!busy}
        closeOnOutsideClick={!busy}
        showCloseButton={!busy}
      >
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <fieldset
              disabled={busy || uncertain || conflict}
              className="space-y-4"
            >
              {fields.map((f) => (
                <FormField
                  key={f.name}
                  label={f.label}
                  required={f.required !== false}
                  error={errors[f.name]}
                >
                  {(props) =>
                    f.options ? (
                      <NativeSelect
                        {...props}
                        value={values[f.name] ?? ""}
                        onChange={(e) =>
                          setValues({ ...values, [f.name]: e.target.value })
                        }
                      >
                        <option value="">Selecione</option>
                        {f.options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </NativeSelect>
                    ) : (
                      <Input
                        {...props}
                        type={f.type ?? "text"}
                        maxLength={f.name === "reason" ? 255 : undefined}
                        value={values[f.name] ?? ""}
                        onChange={(e) =>
                          setValues({ ...values, [f.name]: e.target.value })
                        }
                      />
                    )
                  }
                </FormField>
              ))}
            </fieldset>
            {pendingAmount &&
              parseMoney(values.amount ?? "") &&
              cents(parseMoney(values.amount)!) <= cents(pendingAmount) && (
                <p role="status">
                  Saldo restante após esta operação:{" "}
                  {formatMoney(
                    (
                      (cents(pendingAmount) -
                        cents(parseMoney(values.amount)!)) /
                      BigInt(100)
                    ).toString() +
                      "." +
                      (
                        (cents(pendingAmount) -
                          cents(parseMoney(values.amount)!)) %
                        BigInt(100)
                      )
                        .toString()
                        .padStart(2, "0"),
                  )}
                </p>
              )}
            {message && (
              <p ref={notice} tabIndex={-1} role="alert">
                {message}
              </p>
            )}
            {conflict ? (
              <Button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onDone();
                }}
              >
                Recarregar dados atuais
              </Button>
            ) : (
              <Button type="submit" disabled={busy}>
                {busy
                  ? "Enviando…"
                  : uncertain
                    ? "Repetir a mesma operação"
                    : "Confirmar " + label.toLowerCase()}
              </Button>
            )}
          </form>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
