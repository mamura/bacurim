"use client";
import type {
  AccountType,
  FinancialAccount,
} from "@shared/financial/contracts";
import { accountTypeLabels } from "@shared/financial/values";
import { Button } from "bacurim-ui";
import { useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import { Failure, Field, SelectField } from "./presentation";
import { useWorkspace } from "./workspace";
export function AccountForm({
  account,
  onDone,
  onCancel,
}: {
  account?: FinancialAccount;
  onDone: () => void;
  onCancel: () => void;
}) {
  const { api, canWrite } = useWorkspace();
  const [name, setName] = useState(account?.name ?? "");
  const [type, setType] = useState<AccountType>(account?.type ?? "bank");
  const [invalid, setInvalid] = useState(false);
  const mutation = useMutation(onDone);
  return (
    <section className="rounded border border-border bg-white p-5">
      <h2 className="heading-md mb-4">
        {account ? "Editar conta" : "Nova conta"}
      </h2>
      <form
        aria-label="Dados da conta"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || /[\u0000-\u001f\u007f]/.test(name)) {
            setInvalid(true);
            return;
          }
          if (canWrite)
            void mutation.run(() =>
              account
                ? api.accounts.update(account.public_id, {
                    name: name.trim(),
                    type,
                    version: account.version,
                  })
                : api.accounts.create({ name: name.trim(), type }),
            );
        }}
      >
        {mutation.error != null && <Failure error={mutation.error} />}
        <fieldset
          disabled={mutation.pending || mutation.blocked || !canWrite}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field
            label="Nome da conta"
            autoFocus
            required
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={
              invalid ? "Informe um nome válido." : mutation.fieldError("name")
            }
          />
          <SelectField
            label="Tipo"
            value={type}
            onChange={(e) => setType(e.target.value as AccountType)}
          >
            {Object.entries(accountTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
        </fieldset>
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={mutation.pending || mutation.blocked || !canWrite}
          >
            {mutation.pending ? "Salvando..." : "Salvar conta"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={mutation.pending}
            onClick={onCancel}
          >
            {mutation.blocked ? "Descartar e recarregar" : "Cancelar"}
          </Button>
        </div>
      </form>
    </section>
  );
}
