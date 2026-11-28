"use client";
import type {
  CommitmentNature,
  FinancialQuery,
} from "@shared/financial/contracts";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { PageContent } from "@shared/ui/page-content";
import { Button } from "bacurim-ui";
import { useCallback, useState } from "react";

import { useFinancialFilters } from "../hooks/use-financial-filters";
import { CommitmentTable } from "./commitment-table";
import {
  Empty,
  Failure,
  Field,
  Loading,
  Pagination,
  SelectField,
} from "./presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function CommitmentsPage({ nature }: { nature: CommitmentNature }) {
  return (
    <FinancialWorkspace>
      <CommitmentsContent nature={nature} />
    </FinancialWorkspace>
  );
}
function CommitmentsContent({ nature }: { nature: CommitmentNature }) {
  const { api } = useWorkspace();
  const filters = useFinancialFilters();
  const queryKey = JSON.stringify(filters.query);
  const load = useCallback(
    async (signal: AbortSignal) => {
      const commitments = await api.commitments.list(
        {
          ...(JSON.parse(queryKey) as FinancialQuery),
          "filter[nature]": nature,
        },
        signal,
      );
      const ids = [...new Set(commitments.data.map((c) => c.event_public_id))];
      const entries = await Promise.all(
        ids.map(async (id) => [id, await api.events.get(id)] as const),
      );
      return { commitments, events: Object.fromEntries(entries) };
    },
    [api, queryKey, nature],
  );
  const state = useFinancialQuery(load);
  const [invalid, setInvalid] = useState("");
  return (
    <PageContent
      title={nature === "receivable" ? "Contas a receber" : "Contas a pagar"}
      description="Compromissos previstos, sem registro de recebimento ou pagamento. A condição temporal usa a data de referência informada pela API."
    >
      <form
        key={filters.key}
        aria-label="Filtros de compromissos"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const from = String(form.get("filter[due_from]"));
          const to = String(form.get("filter[due_to]"));
          if (from && to && from > to) {
            setInvalid(
              "A data inicial deve ser anterior ou igual à data final.",
            );
            return;
          }
          setInvalid("");
          filters.update(Object.fromEntries(form) as FinancialQuery);
        }}
      >
        <Field
          label="Vencimento de"
          type="date"
          name="filter[due_from]"
          defaultValue={filters.query["filter[due_from]"] ?? ""}
        />
        <Field
          label="Vencimento até"
          type="date"
          name="filter[due_to]"
          defaultValue={filters.query["filter[due_to]"] ?? ""}
        />
        <Field
          label="Identificador do evento"
          name="filter[event_public_id]"
          defaultValue={filters.query["filter[event_public_id]"] ?? ""}
        />
        <SelectField
          label="Ordenar compromissos"
          name="sort"
          defaultValue={filters.query.sort ?? "created_at"}
        >
          <option value="created_at">Mais antigos</option>
          <option value="-created_at">Mais recentes</option>
          <option value="due_date">Vencimento crescente</option>
          <option value="-due_date">Vencimento decrescente</option>
          <option value="-expected_amount">Maior valor esperado</option>
          <option value="expected_amount">Menor valor esperado</option>
        </SelectField>
        <div className="flex items-end gap-3">
          <Button type="submit">Filtrar compromissos</Button>
          <Button variant="outline" onClick={() => filters.update({})}>
            Limpar
          </Button>
        </div>
      </form>
      {invalid && <p role="alert">{invalid}</p>}
      {state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <Failure error={state.error} retry={state.reload} />
      ) : (
        <>
          {state.data.commitments.data.length === 0 ? (
            <Empty />
          ) : (
            <CommitmentTable
              items={state.data.commitments.data}
              events={state.data.events}
            />
          )}
          <Pagination
            page={state.data.commitments.meta.current_page}
            last={state.data.commitments.meta.last_page}
            total={state.data.commitments.meta.total}
            onPage={(page) => filters.update({ ...filters.query, page })}
          />
        </>
      )}
    </PageContent>
  );
}
