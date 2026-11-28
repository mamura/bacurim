"use client";
import type { FinancialQuery } from "@shared/financial/contracts";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import {
  formatDate,
  formatMoney,
  natureLabels,
} from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { Button } from "bacurim-ui";
import Link from "next/link";
import { useCallback, useState } from "react";

import { useFinancialFilters } from "../hooks/use-financial-filters";
import {
  Empty,
  Failure,
  Field,
  FinancialTable,
  linkStyle,
  Loading,
  Pagination,
  SelectField,
  TableCell,
  TableRow,
} from "./presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function EventsPage() {
  return (
    <FinancialWorkspace>
      <EventsContent />
    </FinancialWorkspace>
  );
}
function EventsContent() {
  const { api, base, canWrite } = useWorkspace();
  const filters = useFinancialFilters();
  const queryKey = JSON.stringify(filters.query);
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [events, categories] = await Promise.all([
        api.events.list(JSON.parse(queryKey) as FinancialQuery, signal),
        allCategories(api, signal),
      ]);
      return { events, categories };
    },
    [api, queryKey],
  );
  const state = useFinancialQuery(load);
  const [invalid, setInvalid] = useState("");
  return (
    <PageContent
      title="Eventos econômicos"
      description="Receitas, custos e despesas reconhecidos por competência. Estes valores não representam caixa realizado."
      actions={
        canWrite && (
          <Link className={linkStyle} href={base + "/events/new"}>
            Novo evento
          </Link>
        )
      }
    >
      {new URLSearchParams(filters.key).get("saved") === "1" && (
        <p role="status">Evento e compromisso inicial salvos com sucesso.</p>
      )}
      <form
        key={filters.key}
        aria-label="Filtros de eventos"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const from = String(form.get("filter[competence_from]"));
          const to = String(form.get("filter[competence_to]"));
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
        <SelectField
          label="Natureza do evento"
          name="filter[nature]"
          defaultValue={filters.query["filter[nature]"] ?? ""}
        >
          <option value="">Todas</option>
          {Object.entries(natureLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </SelectField>
        <Field
          label="Competência de"
          type="date"
          name="filter[competence_from]"
          defaultValue={filters.query["filter[competence_from]"] ?? ""}
        />
        <Field
          label="Competência até"
          type="date"
          name="filter[competence_to]"
          defaultValue={filters.query["filter[competence_to]"] ?? ""}
        />
        <SelectField
          label="Categoria do evento"
          name="filter[category_public_id]"
          defaultValue={filters.query["filter[category_public_id]"] ?? ""}
        >
          <option value="">Todas, inclusive históricas</option>
          {state.status === "ready" &&
            state.data.categories.map((c) => (
              <option key={c.public_id} value={c.public_id}>
                {c.name}
                {c.status === "inactive" ? " (inativa)" : ""}
              </option>
            ))}
        </SelectField>
        <SelectField
          label="Ordenar eventos"
          name="sort"
          defaultValue={filters.query.sort ?? "created_at"}
        >
          <option value="created_at">Mais antigos</option>
          <option value="-created_at">Mais recentes</option>
          <option value="competence_date">Competência crescente</option>
          <option value="-competence_date">Competência decrescente</option>
          <option value="-amount">Maior valor</option>
          <option value="amount">Menor valor</option>
          <option value="description">Descrição</option>
        </SelectField>
        <div className="flex items-end gap-3">
          <Button type="submit">Filtrar eventos</Button>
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
          {state.data.events.data.length === 0 ? (
            <Empty />
          ) : (
            <FinancialTable
              caption="Eventos econômicos"
              headers={[
                "Descrição",
                "Natureza",
                "Categoria",
                "Valor econômico",
                "Competência",
                "Ações",
              ]}
            >
              {state.data.events.data.map((event) => (
                <TableRow key={event.public_id}>
                  <TableCell>
                    <Link
                      className={linkStyle}
                      href={base + "/events/" + event.public_id}
                    >
                      {event.description}
                    </Link>
                  </TableCell>
                  <TableCell>{natureLabels[event.nature]}</TableCell>
                  <TableCell>
                    {event.category.name}
                    {event.category.status === "inactive" ? " (inativa)" : ""}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatMoney(event.amount)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(event.competence_date)}
                  </TableCell>
                  <TableCell>
                    {canWrite && event.editable && (
                      <Link
                        className={linkStyle}
                        href={base + "/events/" + event.public_id + "/edit"}
                      >
                        Editar{" "}
                        <span className="sr-only">{event.description}</span>
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </FinancialTable>
          )}
          <Pagination
            page={state.data.events.meta.current_page}
            last={state.data.events.meta.last_page}
            total={state.data.events.meta.total}
            onPage={(page) => filters.update({ ...filters.query, page })}
          />
        </>
      )}
    </PageContent>
  );
}
