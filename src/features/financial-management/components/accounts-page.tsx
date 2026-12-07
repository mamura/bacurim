"use client";

import type { FinancialQuery } from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { accountTypeLabels } from "@shared/financial/values";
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
import { Dialog, type DialogContentProps } from "@shared/ui/dialog";
import { EmptyState } from "@shared/ui/empty-state";
import { ErrorState } from "@shared/ui/error-state";
import { FormField } from "@shared/ui/form-field";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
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
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
  Wallet,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { AccountEditor } from "./account-editor";
import { AccountForm } from "./account-form";
import { StatusAction } from "./status-action";
import { FinancialWorkspace, useWorkspace } from "./workspace";

type AccountOperation =
  { kind: "create" } | { kind: "edit"; id: string } | null;

const accountHeaders: readonly DataTableHeader[] = [
  "Nome",
  "Tipo",
  "Estado",
  {
    label: "Ações",
    align: "center",
    className: "w-40",
  },
];

const initialQuery: FinancialQuery = {
  page: 1,
  sort: "name",
};

export function AccountsPage() {
  return (
    <FinancialWorkspace>
      <AccountsContent />
    </FinancialWorkspace>
  );
}

function AccountsContent() {
  const { api, base, canWrite } = useWorkspace();

  const [operation, setOperation] = useState<AccountOperation>(null);

  const [notice, setNotice] = useState("");

  const [query, setQuery] = useState<FinancialQuery>(initialQuery);

  const newAccountButtonRef = useRef<HTMLButtonElement>(null);

  const openerRef = useRef<HTMLElement | null>(null);

  const dialogOpenRef = useRef(false);

  const load = useCallback(
    (signal: AbortSignal) => api.accounts.list(query, signal),
    [api, query],
  );

  const state = useFinancialQuery(load);

  const hasActiveFilters = Boolean(
    query["filter[status]"] || query["filter[type]"],
  );

  function openOperation(next: NonNullable<AccountOperation>) {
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

  function closeForm() {
    dialogOpenRef.current = false;

    setOperation(null);

    void state.reload();
  }

  function completeForm(message: string) {
    dialogOpenRef.current = false;

    setOperation(null);
    setNotice(message);

    void state.reload();
  }

  const restoreDialogFocus: NonNullable<
    DialogContentProps["onCloseAutoFocus"]
  > = (event) => {
    event.preventDefault();

    // O conteúdo pode mudar durante o carregamento
    // da edição sem que o modal tenha sido fechado.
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
    } else {
      newAccountButtonRef.current?.focus();
    }

    openerRef.current = null;
  };

  function clearFilters() {
    setQuery({ ...initialQuery });
  }

  function goToFirstPage() {
    setQuery((current) => ({
      ...current,
      page: 1,
    }));
  }

  return (
    <PageContent
      title="Contas financeiras"
      breadcrumbs={[
        {
          label: "Financeiro",
          href: base,
        },
        {
          label: "Contas financeiras",
        },
      ]}
      description="Locais onde sua empresa mantém recursos. O saldo será disponibilizado com as movimentações realizadas."
      actions={
        canWrite && (
          <Button
            ref={newAccountButtonRef}
            type="button"
            startIcon={<Plus size={18} />}
            onClick={openCreate}
          >
            Nova conta
          </Button>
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
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Estado da conta">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    value={query["filter[status]"] ?? ""}
                    onChange={(event) => {
                      const value = (event.target.value ||
                        undefined) as FinancialQuery["filter[status]"];

                      setQuery((current) => ({
                        ...current,
                        page: 1,
                        "filter[status]": value,
                      }));
                    }}
                  >
                    <option value="">Todas</option>
                    <option value="active">Ativas</option>
                    <option value="inactive">Inativas</option>
                  </NativeSelect>
                )}
              </FormField>

              <FormField label="Tipo de conta">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    value={query["filter[type]"] ?? ""}
                    onChange={(event) => {
                      const value = (event.target.value ||
                        undefined) as FinancialQuery["filter[type]"];

                      setQuery((current) => ({
                        ...current,
                        page: 1,
                        "filter[type]": value,
                      }));
                    }}
                  >
                    <option value="">Todos</option>

                    {Object.entries(accountTypeLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </FormField>

              <FormField label="Ordenar contas">
                {(fieldProps) => (
                  <NativeSelect
                    {...fieldProps}
                    value={query.sort}
                    onChange={(event) => {
                      const sort = event.target.value;

                      setQuery((current) => ({
                        ...current,
                        page: 1,
                        sort,
                      }));
                    }}
                  >
                    <option value="name">Nome A–Z</option>

                    <option value="-name">Nome Z–A</option>

                    <option value="created_at">Mais antigas</option>

                    <option value="-created_at">Mais recentes</option>
                  </NativeSelect>
                )}
              </FormField>
            </div>

            {(hasActiveFilters || query.sort !== initialQuery.sort) && (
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

        <Card>
          <CardHeader>
            <CardTitle>Contas cadastradas</CardTitle>

            {state.status === "ready" && (
              <span className="body-sm text-text-secondary">
                {state.data.meta.total}{" "}
                {state.data.meta.total === 1 ? "registro" : "registros"}
              </span>
            )}
          </CardHeader>

          {state.status === "loading" ? (
            <CardContent className="p-0">
              <TableSkeleton
                columns={accountHeaders.length}
                rows={5}
                label="Carregando contas financeiras..."
              />
            </CardContent>
          ) : state.status === "error" ? (
            <CardContent className="p-0">
              <ErrorState
                title="Não foi possível carregar as contas"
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
                {state.data.data.length === 0 ? (
                  state.data.meta.total > 0 ? (
                    <EmptyState
                      title="Nenhuma conta nesta página"
                      description="Retorne à primeira página para consultar as contas disponíveis."
                      icon={<Wallet size={24} />}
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
                      description="Não existem contas financeiras para os critérios selecionados. Tente alterar ou limpar os filtros."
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
                      title="Nenhuma conta cadastrada"
                      description={
                        canWrite
                          ? "Cadastre sua primeira conta para organizar os locais onde sua empresa mantém recursos financeiros."
                          : "Ainda não existem contas financeiras cadastradas nesta empresa."
                      }
                      icon={<Wallet size={24} />}
                    >
                      {canWrite && (
                        <Button
                          type="button"
                          size="sm"
                          startIcon={<Plus size={16} />}
                          onClick={openCreate}
                        >
                          Nova conta
                        </Button>
                      )}
                    </EmptyState>
                  )
                ) : (
                  <DataTable
                    caption="Contas financeiras"
                    headers={accountHeaders}
                  >
                    {state.data.data.map((account) => (
                      <TableRow
                        key={account.public_id}
                        selected={
                          operation?.kind === "edit" &&
                          operation.id === account.public_id
                        }
                      >
                        <TableCell className="font-medium">
                          {account.name}
                        </TableCell>

                        <TableCell>{accountTypeLabels[account.type]}</TableCell>

                        <TableCell>
                          <span
                            className={
                              account.status === "active"
                                ? "inline-flex items-center gap-2 whitespace-nowrap text-success"
                                : "inline-flex items-center gap-2 whitespace-nowrap text-text-secondary"
                            }
                          >
                            <span
                              aria-hidden="true"
                              className="size-2 shrink-0 rounded-full bg-current"
                            />

                            {account.status === "active" ? "Ativa" : "Inativa"}
                          </span>
                        </TableCell>

                        <TableCell align="center" className="py-1.5">
                          {canWrite && (
                            <TableActions>
                              <StatusAction
                                key={account.public_id + ":" + account.version}
                                name={account.name}
                                status={account.status}
                                update={() =>
                                  api.accounts.update(account.public_id, {
                                    version: account.version,
                                    status:
                                      account.status === "active"
                                        ? "inactive"
                                        : "active",
                                  })
                                }
                                onReload={() => {
                                  setNotice("");

                                  void state.reload();
                                }}
                                onDone={() => {
                                  setNotice("Estado da conta atualizado.");

                                  void state.reload();
                                }}
                              />

                              <TableAction
                                label={`Editar ${account.name}`}
                                icon={<Pencil size={16} />}
                                onClick={() => openEdit(account.public_id)}
                              />
                            </TableActions>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </DataTable>
                )}
              </CardContent>

              {state.data.meta.total > 0 && (
                <CardFooter>
                  <Pagination
                    page={state.data.meta.current_page}
                    last={state.data.meta.last_page}
                    total={state.data.meta.total}
                    onPage={(page) =>
                      setQuery((current) => ({
                        ...current,
                        page,
                      }))
                    }
                  />
                </CardFooter>
              )}
            </>
          )}
        </Card>
      </div>

      {/* Cadastro e edição */}

      <Dialog
        open={canWrite && operation !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeForm();
          }
        }}
      >
        {canWrite && operation?.kind === "create" && (
          <AccountForm
            onDone={() => completeForm("Conta salva com sucesso.")}
            onCancel={closeForm}
            onCloseAutoFocus={restoreDialogFocus}
          />
        )}

        {canWrite && operation?.kind === "edit" && (
          <AccountEditor
            key={operation.id}
            id={operation.id}
            onDone={() => completeForm("Conta atualizada com sucesso.")}
            onCancel={closeForm}
            onCloseAutoFocus={restoreDialogFocus}
          />
        )}
      </Dialog>
    </PageContent>
  );
}
