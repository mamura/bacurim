"use client";

import type {
  AccountType,
  FinancialAccount,
} from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { accountTypeLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import {
  DialogBody,
  DialogContent,
  type DialogContentProps,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/ui/dialog";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { NativeSelect } from "@shared/ui/select";
import { Save } from "lucide-react";
import { useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import { useWorkspace } from "./workspace";

interface AccountFormProps {
  account?: FinancialAccount;
  onDone: () => void;
  onCancel: () => void;
  onCloseAutoFocus?: DialogContentProps["onCloseAutoFocus"];
}

export function AccountForm({
  account,
  onDone,
  onCancel,
  onCloseAutoFocus,
}: AccountFormProps) {
  const { api, canWrite } = useWorkspace();

  const [name, setName] = useState(account?.name ?? "");

  const [type, setType] = useState<AccountType>(account?.type ?? "bank");

  const [invalid, setInvalid] = useState(false);

  const mutation = useMutation(onDone);

  const disabled = mutation.pending || mutation.blocked || !canWrite;

  return (
    <DialogContent
      size="md"
      showCloseButton={!mutation.pending}
      closeOnEscape={!mutation.pending}
      closeOnOutsideClick={false}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <DialogHeader>
        <DialogTitle>{account ? "Editar conta" : "Nova conta"}</DialogTitle>

        <DialogDescription>
          {account
            ? "Atualize os dados da conta financeira."
            : "Cadastre uma conta financeira da empresa."}
        </DialogDescription>
      </DialogHeader>

      <form
        aria-label="Dados da conta"
        aria-busy={mutation.pending}
        onSubmit={(event) => {
          event.preventDefault();

          if (disabled) {
            return;
          }

          if (!name.trim() || /[\u0000-\u001f\u007f]/.test(name)) {
            setInvalid(true);
            return;
          }

          setInvalid(false);

          void mutation.run(() =>
            account
              ? api.accounts.update(account.public_id, {
                  name: name.trim(),
                  type,
                  version: account.version,
                })
              : api.accounts.create({
                  name: name.trim(),
                  type,
                }),
          );
        }}
      >
        <DialogBody className="space-y-4">
          {mutation.error != null && (
            <Alert variant="error">{financialError(mutation.error)}</Alert>
          )}

          <fieldset disabled={disabled} className="min-w-0 space-y-4">
            <legend className="sr-only">Dados da conta financeira</legend>

            <FormField
              label="Nome da conta"
              required
              error={
                invalid
                  ? "Informe um nome válido."
                  : mutation.fieldError("name")
              }
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  autoFocus
                  disabled={disabled}
                  maxLength={255}
                  placeholder="Ex.: Conta bancária principal"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setInvalid(false);
                  }}
                />
              )}
            </FormField>

            <FormField
              label="Tipo de conta"
              error={mutation.fieldError("type")}
            >
              {(fieldProps) => (
                <NativeSelect
                  {...fieldProps}
                  disabled={disabled}
                  value={type}
                  onChange={(event) =>
                    setType(event.target.value as AccountType)
                  }
                >
                  {Object.entries(accountTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>
          </fieldset>
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            color="neutral"
            disabled={mutation.pending}
            onClick={onCancel}
          >
            {mutation.blocked ? "Descartar e recarregar" : "Cancelar"}
          </Button>

          <Button
            type="submit"
            loading={mutation.pending}
            disabled={disabled}
            startIcon={
              mutation.pending ? undefined : (
                <Save size={16} aria-hidden="true" />
              )
            }
          >
            {mutation.pending ? "Salvando..." : "Salvar conta"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
