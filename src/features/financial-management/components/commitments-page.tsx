"use client";

import type {
  CommitmentNature,
  FinancialQuery,
} from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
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
import { TableSkeleton } from "@shared/ui/table";
import { CalendarClock, ListFilter, RefreshCw, SearchX } from "lucide-react";
import { useCallback, useState } from "react";

import { useFinancialFilters } from "../hooks/use-financial-filters";
import { commitmentHeaders, CommitmentTable } from "./commitment-table";
import { FinancialWorkspace, useWorkspace } from "./workspace";

interface CommitmentsPageProps {
  nature: CommitmentNature;
}

export function CommitmentsPage({ nature }: CommitmentsPageProps) {
  return (
    <FinancialWorkspace>
      <CommitmentsContent nature={nature} />
    </FinancialWorkspace>
  );
}

function CommitmentsContent({ nature }: CommitmentsPageProps) {
  const { api, base } = useWorkspace();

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

      const ids = [
        ...new Set(
          commitments.data.map((commitment) => commitment.event_public_id),
        ),
      ];

      const entries = await Promise.all(
        ids.map(async (id) => [id, await api.events.get(id)] as const),
      );

      return {
        commitments,
        events: Object.fromEntries(entries),
      };
    },
    [api, queryKey, nature],
  );

  const state = useFinancialQuery(load);

  const [invalid, setInvalid] = useState("");

  const isReceivable = nature === "receivable";

  const title = isReceivable ? "Contas a receber" : "Contas a pagar";

  const hasActiveFilters = Object.entries(filters.query).some(
    ([key, value]) =>
      key.startsWith("filter[") &&
      key !== "filter[nature]" &&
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
      title={title}
      breadcrumbs={[
        {
          label: "Financeiro",
          href: base,
        },
        {
          label: title,
        },
      ]}
      description={
        isReceivable
          ? "Acompanhe os compromissos de recebimento da empresa, seus valores pendentes e vencimentos."
          : "Acompanhe os compromissos de pagamento da empresa, seus valores pendentes e vencimentos."
      }
    >
      <div className="space-y-4">
        <Alert variant="info">
          Os valores apresentados representam compromissos previstos, não
          movimentações realizadas. A condição temporal utiliza a data de
          referência informada pela API.
        </Alert>

        {/* Filtros */}

        <CollapsibleCard
          title="Filtros"
          icon={<ListFilter size={16} />}
          defaultExpanded
        >
          <CardContent>
            <form
              key={filters.key}
              aria-label="Filtros de compromissos"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              onSubmit={(event) => {
                event.preventDefault();

                const form = new FormData(event.currentTarget);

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
              <FormField label="Vencimento de">
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="date"
                    name="filter[due_from]"
                    defaultValue={filters.query["filter[due_from]"] ?? ""}
                  />
                )}
              </FormField>

              <FormField label="Vencimento até">
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="date"
                    name="filter[due_to]"
                    defaultValue={filters.query["filter[due_to]"] ?? ""}
                  />
                )}
              </FormField>

              <FormField label="Identificador do evento">
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    name="filter[event_public_id]"
                    placeholder="Identificador do evento"
                    defaultValue={
                      filters.query["filter[event_public_id]"] ?? ""
                    }
                  />
                )}
              </FormField>

              <FormField label="Ordenar compromissos">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    name="sort"
                    defaultValue={filters.query.sort ?? "created_at"}
                  >
                    <option value="created_at">Mais antigos</option>

                    <option value="-created_at">Mais recentes</option>

                    <option value="due_date">Vencimento crescente</option>

                    <option value="-due_date">Vencimento decrescente</option>

                    <option value="-expected_amount">
                      Maior valor esperado
                    </option>

                    <option value="expected_amount">
                      Menor valor esperado
                    </option>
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

        {/* Listagem */}

        <Card>
          <CardHeader>
            <CardTitle>Compromissos financeiros</CardTitle>

            {state.status === "ready" && (
              <span className="body-sm text-text-secondary">
                {state.data.commitments.meta.total}{" "}
                {state.data.commitments.meta.total === 1
                  ? "registro"
                  : "registros"}
              </span>
            )}
          </CardHeader>

          {state.status === "loading" ? (
            <CardContent className="p-0">
              <TableSkeleton
                columns={commitmentHeaders.length}
                rows={5}
                label="Carregando compromissos financeiros..."
              />
            </CardContent>
          ) : state.status === "error" ? (
            <CardContent className="p-0">
              <ErrorState
                title="Não foi possível carregar os compromissos"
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
                {state.data.commitments.data.length === 0 ? (
                  state.data.commitments.meta.total > 0 ? (
                    <EmptyState
                      title="Nenhum compromisso nesta página"
                      description="Retorne à primeira página para consultar os compromissos disponíveis."
                      icon={<CalendarClock size={24} />}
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
                      description="Não existem compromissos financeiros para os critérios selecionados. Tente alterar ou limpar os filtros."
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
                      title={
                        isReceivable
                          ? "Nenhuma conta a receber"
                          : "Nenhuma conta a pagar"
                      }
                      description={
                        isReceivable
                          ? "Os compromissos de recebimento serão apresentados aqui quando houver eventos econômicos de receita registrados."
                          : "Os compromissos de pagamento serão apresentados aqui quando houver eventos econômicos de custo ou despesa registrados."
                      }
                      icon={<CalendarClock size={24} />}
                    />
                  )
                ) : (
                  <CommitmentTable
                    items={state.data.commitments.data}
                    events={state.data.events}
                  />
                )}
              </CardContent>

              {state.data.commitments.meta.total > 0 && (
                <CardFooter>
                  <Pagination
                    page={state.data.commitments.meta.current_page}
                    last={state.data.commitments.meta.last_page}
                    total={state.data.commitments.meta.total}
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
