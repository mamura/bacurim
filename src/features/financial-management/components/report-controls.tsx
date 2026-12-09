"use client";
import {
  allAccounts,
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { validCivilDate } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { NativeSelect } from "@shared/ui/select";
import { useCallback, useRef, useState } from "react";

import { useWorkspace } from "./workspace";
export function ReportControls({
  mode,
  query,
  update,
}: {
  mode: "result" | "cash";
  query: Record<string, string>;
  update: (v: Record<string, string | undefined>) => void;
}) {
  const { api } = useWorkspace();
  const [error, setError] = useState("");
  const notice = useRef<HTMLParagraphElement>(null);
  const load = useCallback(
    async (signal: AbortSignal) => ({
      categories: await allCategories(api, signal),
      accounts: await allAccounts(api, signal),
    }),
    [api],
  );
  const state = useFinancialQuery(load);
  return (
    <form
      className="mb-6 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const from = String(data.get("from") ?? ""),
          through = String(data.get("through") ?? "");
        if (
          !validCivilDate(from) ||
          !validCivilDate(through) ||
          from > through
        ) {
          setError(
            "Informe um período válido, com início anterior ou igual ao fim.",
          );
          requestAnimationFrame(() => notice.current?.focus());
          return;
        }
        setError("");
        update({
          from,
          through,
          ...(mode === "result"
            ? {
                category_public_id: String(
                  data.get("category_public_id") ?? "",
                ),
                nature: String(data.get("nature") ?? ""),
              }
            : {
                account_public_id: String(data.get("account_public_id") ?? ""),
              }),
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Início do período" required>
          {(p) => (
            <Input
              {...p}
              name="from"
              type="date"
              defaultValue={query.from ?? ""}
            />
          )}
        </FormField>
        <FormField label="Fim do período" required>
          {(p) => (
            <Input
              {...p}
              name="through"
              type="date"
              defaultValue={query.through ?? ""}
            />
          )}
        </FormField>
        {mode === "result" ? (
          <>
            <FormField label="Categoria do resultado">
              {(p) => (
                <NativeSelect
                  {...p}
                  name="category_public_id"
                  defaultValue={query.category_public_id ?? ""}
                  disabled={state.status !== "ready"}
                >
                  <option value="">Todas as categorias</option>
                  {state.status === "ready" &&
                    state.data.categories.map((c) => (
                      <option key={c.public_id} value={c.public_id}>
                        {c.name}
                        {c.status === "inactive" ? " (inativa)" : ""}
                      </option>
                    ))}
                </NativeSelect>
              )}
            </FormField>
            <FormField label="Natureza do resultado">
              {(p) => (
                <NativeSelect
                  {...p}
                  name="nature"
                  defaultValue={query.nature ?? ""}
                >
                  <option value="">Todas</option>
                  <option value="income">Receitas</option>
                  <option value="cost">Custos</option>
                  <option value="expense">Despesas</option>
                </NativeSelect>
              )}
            </FormField>
          </>
        ) : (
          <FormField label="Conta do fluxo de caixa">
            {(p) => (
              <NativeSelect
                {...p}
                name="account_public_id"
                defaultValue={query.account_public_id ?? ""}
                disabled={state.status !== "ready"}
              >
                <option value="">Todas as contas</option>
                {state.status === "ready" &&
                  state.data.accounts.map((a) => (
                    <option key={a.public_id} value={a.public_id}>
                      {a.name}
                      {a.status === "inactive" ? " (inativa)" : ""}
                    </option>
                  ))}
              </NativeSelect>
            )}
          </FormField>
        )}
      </div>
      {error && (
        <p role="alert" tabIndex={-1} ref={notice}>
          {error}
        </p>
      )}
      {state.status === "error" && (
        <p role="alert">
          Referências não carregadas.{" "}
          <Button type="button" onClick={state.reload}>
            Recarregar filtros
          </Button>
        </p>
      )}
      <Button type="submit" disabled={state.status !== "ready"}>
        Consultar período
      </Button>
    </form>
  );
}
