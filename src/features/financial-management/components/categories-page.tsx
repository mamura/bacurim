"use client";

import { categoryPath } from "@shared/financial/categories";
import type {
  EconomicNature,
  ResourceStatus,
} from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { natureLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CollapsibleCard,
} from "@shared/ui/card";
import { Dialog, type DialogContentProps } from "@shared/ui/dialog";
import { EmptyState } from "@shared/ui/empty-state";
import { ErrorState } from "@shared/ui/error-state";
import { FormField } from "@shared/ui/form-field";
import { PageContent } from "@shared/ui/page-content";
import { NativeSelect } from "@shared/ui/select";
import {
  DataTable,
  type DataTableHeader,
  TableAction,
  TableActions,
  TableCell,
  TableRow,
  TableSkeleton,
} from "@shared/ui/table";
import {
  ListFilter,
  ListTree,
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
  Tags,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { CategoryEditor } from "./category-editor";
import { CategoryForm } from "./category-form";
import { CategoryInitialization } from "./category-initialization";
import { StatusAction } from "./status-action";
import { FinancialWorkspace, useWorkspace } from "./workspace";

type CategoryOperation =
  | { kind: "create" }
  | { kind: "edit"; id: string }
  | { kind: "initialize" }
  | null;

const categoryHeaders: readonly DataTableHeader[] = [
  "Categoria e hierarquia",
  "Natureza",
  "Estado",
  "Origem",
  {
    label: "Ações",
    align: "center",
    className: "w-24",
  },
];

export function CategoriesPage() {
  return (
    <FinancialWorkspace>
      <CategoriesContent />
    </FinancialWorkspace>
  );
}

function CategoriesContent() {
  const { api, base, canWrite } = useWorkspace();

  const [operation, setOperation] = useState<CategoryOperation>(null);

  const [notice, setNotice] = useState("");

  const [nature, setNature] = useState<EconomicNature | "">("");

  const [status, setStatus] = useState<ResourceStatus | "">("");

  const newCategoryButtonRef = useRef<HTMLButtonElement>(null);

  const listRegionRef = useRef<HTMLDivElement>(null);

  const openerRef = useRef<HTMLElement | null>(null);

  const dialogOpenRef = useRef(false);

  const load = useCallback(
    (signal: AbortSignal) => allCategories(api, signal),
    [api],
  );

  const state = useFinancialQuery(load);

  const hasActiveFilters = Boolean(nature || status);

  const categories =
    state.status === "ready"
      ? state.data
          .filter(
            (category) =>
              (!nature || category.nature === nature) &&
              (!status || category.status === status),
          )
          .sort((a, b) =>
            categoryPath(a, state.data).localeCompare(
              categoryPath(b, state.data),
              "pt-BR",
            ),
          )
      : [];

  function openOperation(next: NonNullable<CategoryOperation>) {
    openerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    dialogOpenRef.current = true;

    setNotice("");
    setOperation(next);
  }

  function openCreate() {
    openOperation({ kind: "create" });
  }

  function openEdit(id: string) {
    openOperation({
      kind: "edit",
      id,
    });
  }

  function openInitialization() {
    openOperation({
      kind: "initialize",
    });
  }

  function closeOperation() {
    dialogOpenRef.current = false;

    setOperation(null);

    void state.reload();
  }

  function completeOperation(message: string) {
    dialogOpenRef.current = false;

    setOperation(null);
    setNotice(message);

    void state.reload();
  }

  function clearFilters() {
    setNature("");
    setStatus("");
  }

  const restoreDialogFocus: NonNullable<
    DialogContentProps["onCloseAutoFocus"]
  > = (event) => {
    event.preventDefault();

    if (dialogOpenRef.current) {
      return;
    }

    const opener = openerRef.current;

    if (
      opener?.isConnected &&
      opener !== document.body &&
      !opener.matches(":disabled")
    ) {
      opener.focus();
    } else if (
      newCategoryButtonRef.current &&
      !newCategoryButtonRef.current.disabled
    ) {
      newCategoryButtonRef.current.focus();
    } else {
      listRegionRef.current?.focus();
    }

    openerRef.current = null;
  };

  return (
    <PageContent
      title="Categorias financeiras"
      breadcrumbs={[
        {
          label: "Financeiro",
          href: base,
        },
        {
          label: "Categorias financeiras",
        },
      ]}
      description="Classifique receitas, custos e despesas. Categorias inativas continuam identificáveis no histórico."
      actions={
        canWrite && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              color="neutral"
              disabled={state.status !== "ready"}
              startIcon={<ListTree size={18} />}
              onClick={openInitialization}
            >
              Estrutura inicial
            </Button>

            <Button
              ref={newCategoryButtonRef}
              type="button"
              disabled={state.status !== "ready"}
              startIcon={<Plus size={18} />}
              onClick={openCreate}
            >
              Nova categoria
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        {notice && <Alert variant="success">{notice}</Alert>}

        {/* Filtros */}

        <CollapsibleCard
          title="Filtros"
          icon={<ListFilter size={16} />}
          defaultExpanded
        >
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Natureza da categoria">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    value={nature}
                    onChange={(event) =>
                      setNature(event.target.value as EconomicNature | "")
                    }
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

              <FormField label="Estado da categoria">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as ResourceStatus | "")
                    }
                  >
                    <option value="">Todos</option>

                    <option value="active">Ativas</option>

                    <option value="inactive">Inativas</option>
                  </NativeSelect>
                )}
              </FormField>
            </div>

            {hasActiveFilters && (
              <div className="mt-4 flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  color="neutral"
                  size="sm"
                  onClick={clearFilters}
                >
                  Limpar filtros
                </Button>
              </div>
            )}
          </CardContent>
        </CollapsibleCard>

        {/* Listagem */}

        <div
          ref={listRegionRef}
          tabIndex={-1}
          role="region"
          aria-label="Listagem de categorias financeiras"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Card>
            <CardHeader>
              <CardTitle>Categorias cadastradas</CardTitle>

              {state.status === "ready" && (
                <span className="body-sm text-text-secondary">
                  {categories.length}{" "}
                  {categories.length === 1 ? "registro" : "registros"}
                  {hasActiveFilters && ` de ${state.data.length}`}
                </span>
              )}
            </CardHeader>

            {state.status === "loading" ? (
              <CardContent className="p-0">
                <TableSkeleton
                  columns={categoryHeaders.length}
                  rows={5}
                  label="Carregando categorias financeiras..."
                />
              </CardContent>
            ) : state.status === "error" ? (
              <CardContent className="p-0">
                <ErrorState
                  title="Não foi possível carregar as categorias"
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
              <CardContent className="p-0">
                {state.data.length === 0 ? (
                  <EmptyState
                    title="Nenhuma categoria cadastrada"
                    description={
                      canWrite
                        ? "Comece adicionando a estrutura inicial de categorias ou crie uma categoria personalizada."
                        : "Ainda não existem categorias financeiras cadastradas nesta empresa."
                    }
                    icon={<Tags size={24} />}
                  >
                    {canWrite && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          color="neutral"
                          startIcon={<ListTree size={16} />}
                          onClick={openInitialization}
                        >
                          Estrutura inicial
                        </Button>

                        <Button
                          type="button"
                          startIcon={<Plus size={16} />}
                          onClick={openCreate}
                        >
                          Nova categoria
                        </Button>
                      </>
                    )}
                  </EmptyState>
                ) : categories.length === 0 ? (
                  <EmptyState
                    title="Nenhum resultado encontrado"
                    description="Não existem categorias para os critérios selecionados. Tente alterar ou limpar os filtros."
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
                  <DataTable
                    caption="Categorias financeiras"
                    headers={categoryHeaders}
                  >
                    {categories.map((category) => (
                      <TableRow
                        key={category.public_id}
                        selected={
                          operation?.kind === "edit" &&
                          operation.id === category.public_id
                        }
                      >
                        <TableCell className="font-medium">
                          {categoryPath(category, state.data)}
                        </TableCell>

                        <TableCell>{natureLabels[category.nature]}</TableCell>

                        <TableCell>
                          <span
                            className={
                              category.status === "active"
                                ? "inline-flex items-center gap-2 whitespace-nowrap text-success"
                                : "inline-flex items-center gap-2 whitespace-nowrap text-text-secondary"
                            }
                          >
                            <span
                              aria-hidden="true"
                              className="size-2 shrink-0 rounded-full bg-current"
                            />

                            {category.status === "active" ? "Ativa" : "Inativa"}
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          {category.is_default
                            ? "Estrutura inicial"
                            : "Personalizada"}
                        </TableCell>

                        <TableCell align="center" className="py-1.5">
                          {canWrite && (
                            <TableActions>
                              <StatusAction
                                key={
                                  category.public_id + ":" + category.version
                                }
                                name={category.name}
                                status={category.status}
                                update={() =>
                                  api.categories.update(category.public_id, {
                                    version: category.version,
                                    status:
                                      category.status === "active"
                                        ? "inactive"
                                        : "active",
                                  })
                                }
                                onReload={() => {
                                  setNotice("");

                                  void state.reload();
                                }}
                                onDone={() => {
                                  setNotice("Estado da categoria atualizado.");

                                  void state.reload();
                                }}
                              />

                              <TableAction
                                label={`Editar ${category.name}`}
                                icon={<Pencil size={16} />}
                                onClick={() => openEdit(category.public_id)}
                              />
                            </TableActions>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </DataTable>
                )}
              </CardContent>
            )}
          </Card>
        </div>
      </div>

      {/* Cadastro, edição e inicialização */}

      <Dialog
        open={canWrite && operation !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeOperation();
          }
        }}
      >
        {canWrite &&
          state.status === "ready" &&
          operation?.kind === "create" && (
            <CategoryForm
              categories={state.data}
              onDone={() => completeOperation("Categoria salva com sucesso.")}
              onCancel={closeOperation}
              onCloseAutoFocus={restoreDialogFocus}
            />
          )}

        {canWrite && state.status === "ready" && operation?.kind === "edit" && (
          <CategoryEditor
            key={operation.id}
            id={operation.id}
            categories={state.data}
            onDone={() =>
              completeOperation("Categoria atualizada com sucesso.")
            }
            onCancel={closeOperation}
            onCloseAutoFocus={restoreDialogFocus}
          />
        )}

        {canWrite && operation?.kind === "initialize" && (
          <CategoryInitialization
            onDone={() =>
              completeOperation(
                "Estrutura inicial de categorias processada com sucesso.",
              )
            }
            onCancel={closeOperation}
            onCloseAutoFocus={restoreDialogFocus}
          />
        )}
      </Dialog>
    </PageContent>
  );
}
