"use client";
import type { FinancialQuery } from "@shared/financial/contracts";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { accountTypeLabels } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { Button } from "bacurim-ui";
import { useCallback, useState } from "react";

import { AccountEditor } from "./account-editor";
import { AccountForm } from "./account-form";
import {
  Empty,
  Failure,
  FinancialTable,
  Loading,
  Pagination,
  SelectField,
  TableCell,
  TableRow,
} from "./presentation";
import { StatusAction } from "./status-action";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function AccountsPage() {
  return (
    <FinancialWorkspace>
      <AccountsContent />
    </FinancialWorkspace>
  );
}
function AccountsContent() {
  const { api, canWrite } = useWorkspace();
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState<FinancialQuery>({ page: 1, sort: "name" });
  const load = useCallback(
    (signal: AbortSignal) => api.accounts.list(query, signal),
    [api, query],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      actions={
        canWrite && (
          <Button
            onClick={() => {
              setEditing(null);
              setCreating(true);
              setNotice("");
            }}
          >
            Nova conta
          </Button>
        )
      }
      title="Contas financeiras"
      description="Locais onde sua empresa mantém recursos. O saldo será disponibilizado com as movimentações realizadas."
    >
      {notice && <p role="status">{notice}</p>}
      {editing && (
        <AccountEditor
          id={editing}
          onDone={() => {
            setEditing(null);
            setNotice("Conta atualizada com sucesso.");
            void state.reload();
          }}
          onCancel={() => {
            setEditing(null);
            void state.reload();
          }}
        />
      )}
      {creating && (
        <AccountForm
          onDone={() => {
            setCreating(false);
            setNotice("Conta salva com sucesso.");
            void state.reload();
          }}
          onCancel={() => {
            setCreating(false);
            void state.reload();
          }}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField
          label="Estado da conta"
          value={query["filter[status]"] ?? ""}
          onChange={(e) =>
            setQuery({
              ...query,
              page: 1,
              "filter[status]": (e.target.value ||
                undefined) as FinancialQuery["filter[status]"],
            })
          }
        >
          <option value="">Todas</option>
          <option value="active">Ativas</option>
          <option value="inactive">Inativas</option>
        </SelectField>
        <SelectField
          label="Tipo de conta"
          value={query["filter[type]"] ?? ""}
          onChange={(e) =>
            setQuery({
              ...query,
              page: 1,
              "filter[type]": (e.target.value ||
                undefined) as FinancialQuery["filter[type]"],
            })
          }
        >
          <option value="">Todos</option>
          {Object.entries(accountTypeLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Ordenar contas"
          value={query.sort}
          onChange={(e) =>
            setQuery({ ...query, page: 1, sort: e.target.value })
          }
        >
          <option value="name">Nome A–Z</option>
          <option value="-name">Nome Z–A</option>
          <option value="created_at">Mais antigas</option>
          <option value="-created_at">Mais recentes</option>
        </SelectField>
      </div>
      {state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <Failure error={state.error} retry={state.reload} />
      ) : (
        <>
          {state.data.data.length === 0 ? (
            <Empty />
          ) : (
            <FinancialTable
              caption="Contas financeiras"
              headers={["Nome", "Tipo", "Estado", "Ações"]}
            >
              {state.data.data.map((account) => (
                <TableRow key={account.public_id}>
                  <TableCell>{account.name}</TableCell>
                  <TableCell>{accountTypeLabels[account.type]}</TableCell>
                  <TableCell>
                    {account.status === "active" ? "Ativa" : "Inativa"}
                  </TableCell>
                  <TableCell>
                    {canWrite && (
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
                    )}
                    {canWrite && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setCreating(false);
                          setEditing(account.public_id);
                        }}
                      >
                        Editar <span className="sr-only">{account.name}</span>
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </FinancialTable>
          )}
          <Pagination
            page={state.data.meta.current_page}
            last={state.data.meta.last_page}
            total={state.data.meta.total}
            onPage={(page) => setQuery({ ...query, page })}
          />
        </>
      )}
    </PageContent>
  );
}
