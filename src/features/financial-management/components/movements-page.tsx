"use client";
import { financialError } from "@shared/financial/errors";
import {
  allAccounts,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { formatDate, formatMoney } from "@shared/financial/values";
import { Button } from "@shared/ui/button";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
import { NativeSelect } from "@shared/ui/select";
import { DataTable, TableCell, TableRow } from "@shared/ui/table";
import Link from "next/link";
import { useCallback } from "react";

import { useFinancialFilters } from "../hooks/use-financial-filters";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export const movementLabels = {
  receipt: "Recebimento",
  payment: "Pagamento",
  transfer: "Transferência",
  reversal: "Estorno",
  opening: "Abertura",
  distribution: "Retirada do proprietário",
  distribution_return: "Devolução de retirada",
} as const;
export function MovementsPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base } = useWorkspace();
  const { query, update } = useFinancialFilters({ sort: "-effective_date" });
  const key = JSON.stringify(query);
  const load = useCallback(
    (signal: AbortSignal) => api.lifecycle.movements(JSON.parse(key), signal),
    [api, key],
  );
  const state = useFinancialQuery(load);
  const loadAccounts = useCallback(
    (signal: AbortSignal) => allAccounts(api, signal),
    [api],
  );
  const accounts = useFinancialQuery(loadAccounts);
  return (
    <PageContent
      title="Movimentações"
      description="Fatos de caixa e seus vínculos, inclusive movimentos futuros e compensatórios."
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Movimentações" },
      ]}
    >
      <form
        className="mb-6 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          update({
            ...query,
            page: 1,
            "filter[account_public_id]":
              String(f.get("account") ?? "") || undefined,
            "filter[effective_from]": String(f.get("from") ?? "") || undefined,
            "filter[effective_to]": String(f.get("to") ?? "") || undefined,
          });
        }}
      >
        <FormField label="Conta">
          {(p) => (
            <NativeSelect
              {...p}
              name="account"
              key={query["filter[account_public_id]"] ?? "all"}
              defaultValue={query["filter[account_public_id]"] ?? ""}
              disabled={accounts.status !== "ready"}
            >
              <option value="">Todas as contas</option>
              {accounts.status === "ready" &&
                accounts.data.map((a) => (
                  <option key={a.public_id} value={a.public_id}>
                    {a.name}
                    {a.status === "inactive" ? " (inativa)" : ""}
                  </option>
                ))}
            </NativeSelect>
          )}
        </FormField>
        {accounts.status === "error" && (
          <p role="alert">
            Não foi possível carregar as contas.{" "}
            <Button type="button" onClick={accounts.reload}>
              Recarregar contas
            </Button>
          </p>
        )}
        <FormField label="Data efetiva inicial">
          {(p) => (
            <Input
              {...p}
              name="from"
              type="date"
              defaultValue={query["filter[effective_from]"] ?? ""}
            />
          )}
        </FormField>
        <FormField label="Data efetiva final">
          {(p) => (
            <Input
              {...p}
              name="to"
              type="date"
              defaultValue={query["filter[effective_to]"] ?? ""}
            />
          )}
        </FormField>
        <Button type="submit">Filtrar</Button>
      </form>
      {state.status !== "ready" ? (
        <p role={state.status === "error" ? "alert" : "status"}>
          {state.status === "error"
            ? financialError(state.error)
            : "Carregando movimentos…"}{" "}
          <Button onClick={state.reload}>Recarregar</Button>
        </p>
      ) : (
        <>
          {!state.data.data.length ? (
            <p>Nenhuma movimentação encontrada.</p>
          ) : (
            <DataTable
              caption="Histórico de caixa"
              headers={[
                "Data efetiva",
                "Tipo",
                "Direção",
                "Valor",
                "Conta",
                "Detalhes",
              ]}
            >
              {state.data.data.map((m) => (
                <TableRow key={m.public_id}>
                  <TableCell>{formatDate(m.effective_date)}</TableCell>
                  <TableCell>{movementLabels[m.origin]}</TableCell>
                  <TableCell>
                    {m.direction === "in" ? "Entrada" : "Saída"}
                  </TableCell>
                  <TableCell>{formatMoney(m.amount)}</TableCell>
                  <TableCell className="break-all">
                    {accounts.status === "ready"
                      ? (accounts.data.find(
                          (a) => a.public_id === m.account_public_id,
                        )?.name ?? m.account_public_id)
                      : m.account_public_id}
                  </TableCell>
                  <TableCell>
                    <Link
                      className="underline"
                      href={base + "/movements/" + m.public_id}
                    >
                      Consultar movimento
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </DataTable>
          )}
          <Pagination
            page={state.data.meta.current_page}
            last={state.data.meta.last_page}
            total={state.data.meta.total}
            onPage={(page) => update({ ...query, page })}
          />
        </>
      )}
    </PageContent>
  );
}
