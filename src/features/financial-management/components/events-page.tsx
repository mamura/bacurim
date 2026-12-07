"use client";

import { EconomicValue } from "@shared/financial/components/economic-value";
import type { FinancialQuery } from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { formatDate, natureLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button, buttonClassName } from "@shared/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CollapsibleCard,
} from "@shared/ui/card";
import { EmptyState } from "@shared/ui/empty-state";
import { ErrorState } from "@shared/ui/error-state";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
import { NativeSelect } from "@shared/ui/select";
import {
  DataTable,
  type DataTableHeader,
  TableAction,
  TableActions,
  TableCell,
  tableLinkStyle,
  TableRow,
  TableSkeleton,
} from "@shared/ui/table";
import {
  ClipboardList,
  ListFilter,
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { useFinancialFilters } from "../hooks/use-financial-filters";
import { FinancialWorkspace, useWorkspace } from "./workspace";

const eventHeaders: readonly DataTableHeader[] = [
  "Descrição",
  "Natureza",
  "Categoria",
  {
    label: "Valor econômico",
    align: "right",
    className: "whitespace-nowrap",
  },
  "Competência",
  {
    label: "Ações",
    align: "center",
    className: "w-24",
  },
];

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

  const hasActiveFilters = Object.entries(filters.query).some(
    ([key, value]) =>
      key.startsWith("filter[") &&
      value !== undefined &&
      value !== null &&
      String(value).trim() !== "",
  );

  function clearFilters() {
    setInvalid("");
    filters.update({});
  }

  function goToFirstPage() {
    filters.update({
      ...filters.query,
      page: 1,
    });
  }

  return (
    <PageContent
      title="Eventos econômicos"
      breadcrumbs={[
        {
          label: "Financeiro",
          href: base,
        },
        {
          label: "Eventos econômicos",
        },
      ]}
      description="Receitas, custos e despesas reconhecidos por competência. Estes valores não representam caixa realizado."
      actions={
        canWrite && (
          <Link
            href={base + "/events/new"}
            className={buttonClassName({
              className: "hover:bg-primary-hover active:bg-primary-active",
            })}
          >
            <Plus size={18} aria-hidden="true" />
            Novo evento
          </Link>
        )
      }
    >
      <div className="space-y-4">
        {new URLSearchParams(filters.key).get("saved") === "1" && (
          <Alert variant="success">
            Evento e compromisso inicial salvos com sucesso.
          </Alert>
        )}

        <CollapsibleCard
          title="Filtros"
          icon={<ListFilter size={16} />}
          defaultExpanded
        >
          <CardContent>
            <form
              key={filters.key}
              aria-label="Filtros de eventos"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              onSubmit={(event) => {
                event.preventDefault();

                const form = new FormData(event.currentTarget);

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
              <FormField label="Natureza do evento">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    name="filter[nature]"
                    defaultValue={filters.query["filter[nature]"] ?? ""}
                  >
                    <option value="">Todas</option>

                    {Object.entries(natureLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </FormField>

              <FormField label="Competência de">
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="date"
                    name="filter[competence_from]"
                    defaultValue={
                      filters.query["filter[competence_from]"] ?? ""
                    }
                  />
                )}
              </FormField>

              <FormField label="Competência até">
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="date"
                    name="filter[competence_to]"
                    defaultValue={filters.query["filter[competence_to]"] ?? ""}
                  />
                )}
              </FormField>

              <FormField label="Categoria do evento">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    name="filter[category_public_id]"
                    defaultValue={
                      filters.query["filter[category_public_id]"] ?? ""
                    }
                  >
                    <option value="">Todas, inclusive históricas</option>

                    {state.status === "ready" &&
                      state.data.categories.map((category) => (
                        <option
                          key={category.public_id}
                          value={category.public_id}
                        >
                          {category.name}

                          {category.status === "inactive" ? " (inativa)" : ""}
                        </option>
                      ))}
                  </NativeSelect>
                )}
              </FormField>

              <FormField label="Ordenar eventos">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    name="sort"
                    defaultValue={filters.query.sort ?? "created_at"}
                  >
                    <option value="created_at">Mais antigos</option>

                    <option value="-created_at">Mais recentes</option>

                    <option value="competence_date">
                      Competência crescente
                    </option>

                    <option value="-competence_date">
                      Competência decrescente
                    </option>

                    <option value="-amount">Maior valor</option>

                    <option value="amount">Menor valor</option>

                    <option value="description">Descrição</option>
                  </NativeSelect>
                )}
              </FormField>

              <div className="flex flex-wrap items-end gap-2">
                <Button type="submit" startIcon={<ListFilter size={16} />}>
                  Filtrar
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  color="neutral"
                  onClick={clearFilters}
                >
                  Limpar
                </Button>
              </div>
            </form>

            {invalid && (
              <Alert variant="error" className="mt-4">
                {invalid}
              </Alert>
            )}
          </CardContent>
        </CollapsibleCard>

        <Card>
          <CardHeader>
            <CardTitle>Registros financeiros</CardTitle>

            {state.status === "ready" && (
              <span className="body-sm text-text-secondary">
                {state.data.events.meta.total}{" "}
                {state.data.events.meta.total === 1 ? "registro" : "registros"}
              </span>
            )}
          </CardHeader>

          {state.status === "loading" ? (
            <CardContent className="p-0">
              <TableSkeleton
                columns={eventHeaders.length}
                rows={5}
                label="Carregando eventos econômicos..."
              />
            </CardContent>
          ) : state.status === "error" ? (
            <CardContent className="p-0">
              <ErrorState
                title="Não foi possível carregar os eventos"
                description={financialError(state.error)}
              >
                <Button
                  type="button"
                  variant="outline"
                  color="neutral"
                  startIcon={<RefreshCw size={16} />}
                  onClick={state.reload}
                >
                  Tentar novamente
                </Button>
              </ErrorState>
            </CardContent>
          ) : (
            <>
              <CardContent className="p-0">
                {state.data.events.data.length === 0 ? (
                  state.data.events.meta.total > 0 ? (
                    <EmptyState
                      title="Nenhum evento nesta página"
                      description="Retorne à primeira página para consultar os registros disponíveis."
                      icon={<ClipboardList size={24} />}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        color="neutral"
                        onClick={goToFirstPage}
                      >
                        Primeira página
                      </Button>
                    </EmptyState>
                  ) : hasActiveFilters ? (
                    <EmptyState
                      title="Nenhum resultado encontrado"
                      description="Não existem eventos econômicos para os critérios selecionados. Tente alterar ou limpar os filtros."
                      icon={<SearchX size={24} />}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        color="neutral"
                        onClick={clearFilters}
                      >
                        Limpar filtros
                      </Button>
                    </EmptyState>
                  ) : (
                    <EmptyState
                      title="Nenhum evento cadastrado"
                      description={
                        canWrite
                          ? "Cadastre seu primeiro evento econômico para começar a acompanhar as receitas, os custos e as despesas da empresa."
                          : "Ainda não existem eventos econômicos cadastrados nesta empresa."
                      }
                      icon={<ClipboardList size={24} />}
                    >
                      {canWrite && (
                        <Link
                          href={base + "/events/new"}
                          className={buttonClassName({
                            size: "sm",
                            className:
                              "hover:bg-primary-hover active:bg-primary-active",
                          })}
                        >
                          <Plus size={16} aria-hidden="true" />
                          Novo evento
                        </Link>
                      )}
                    </EmptyState>
                  )
                ) : (
                  <DataTable
                    caption="Eventos econômicos"
                    headers={eventHeaders}
                  >
                    {state.data.events.data.map((event) => (
                      <TableRow key={event.public_id}>
                        <TableCell>
                          <Link
                            className={tableLinkStyle}
                            href={base + "/events/" + event.public_id}
                          >
                            {event.description}
                          </Link>
                        </TableCell>

                        <TableCell>{natureLabels[event.nature]}</TableCell>

                        <TableCell>
                          {event.category.name}

                          {event.category.status === "inactive"
                            ? " (inativa)"
                            : ""}
                        </TableCell>

                        <TableCell align="right" className="whitespace-nowrap">
                          <EconomicValue
                            amount={event.amount}
                            nature={event.nature}
                          />
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          {formatDate(event.competence_date)}
                        </TableCell>

                        <TableCell align="center" className="py-1.5">
                          {canWrite && event.editable && (
                            <TableActions>
                              <TableAction
                                label={`Editar ${event.description}`}
                                icon={<Pencil size={16} />}
                                href={
                                  base + "/events/" + event.public_id + "/edit"
                                }
                              />
                            </TableActions>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </DataTable>
                )}
              </CardContent>

              {state.data.events.meta.total > 0 && (
                <CardFooter>
                  <Pagination
                    page={state.data.events.meta.current_page}
                    last={state.data.events.meta.last_page}
                    total={state.data.events.meta.total}
                    onPage={(page) =>
                      filters.update({
                        ...filters.query,
                        page,
                      })
                    }
                  />
                </CardFooter>
              )}
            </>
          )}
        </Card>
      </div>
    </PageContent>
  );
}
