"use client";
import { categoryPath } from "@shared/financial/categories";
import type {
  EconomicNature,
  ResourceStatus,
} from "@shared/financial/contracts";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { natureLabels } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { Button } from "bacurim-ui";
import { useCallback, useState } from "react";

import { CategoryEditor } from "./category-editor";
import { CategoryForm } from "./category-form";
import { CategoryInitialization } from "./category-initialization";
import {
  Empty,
  Failure,
  FinancialTable,
  Loading,
  SelectField,
  TableCell,
  TableRow,
} from "./presentation";
import { StatusAction } from "./status-action";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function CategoriesPage() {
  return (
    <FinancialWorkspace>
      <CategoriesContent />
    </FinancialWorkspace>
  );
}
function CategoriesContent() {
  const { api, canWrite } = useWorkspace();
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const load = useCallback(
    (signal: AbortSignal) => allCategories(api, signal),
    [api],
  );
  const state = useFinancialQuery(load);
  const [nature, setNature] = useState<EconomicNature | "">("");
  const [status, setStatus] = useState<ResourceStatus | "">("");
  const categories =
    state.status === "ready"
      ? state.data
          .filter(
            (c) =>
              (!nature || c.nature === nature) &&
              (!status || c.status === status),
          )
          .sort((a, b) =>
            categoryPath(a, state.data).localeCompare(
              categoryPath(b, state.data),
              "pt-BR",
            ),
          )
      : [];
  return (
    <PageContent
      actions={
        canWrite &&
        state.status === "ready" && (
          <Button
            onClick={() => {
              setEditing(null);
              setCreating(true);
            }}
          >
            Nova categoria
          </Button>
        )
      }
      title="Categorias financeiras"
      description="Classifique receitas, custos e despesas. Categorias inativas continuam identificáveis no histórico."
    >
      {notice && <p role="status">{notice}</p>}
      {state.status === "ready" && canWrite && (
        <details open={state.data.length === 0} className="space-y-3">
          <summary className="cursor-pointer font-medium text-primary">
            Estrutura inicial de categorias
          </summary>
          <CategoryInitialization
            onDone={() => {
              setNotice("Categorias iniciais adicionadas.");
              void state.reload();
            }}
          />
        </details>
      )}
      {editing && state.status === "ready" && (
        <CategoryEditor
          id={editing}
          categories={state.data}
          onDone={() => {
            setEditing(null);
            setNotice("Categoria atualizada com sucesso.");
            void state.reload();
          }}
          onCancel={() => {
            setEditing(null);
            void state.reload();
          }}
        />
      )}
      {creating && state.status === "ready" && (
        <CategoryForm
          categories={state.data}
          onDone={() => {
            setCreating(false);
            setNotice("Categoria salva com sucesso.");
            void state.reload();
          }}
          onCancel={() => {
            setCreating(false);
            void state.reload();
          }}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Natureza da categoria"
          value={nature}
          onChange={(e) => setNature(e.target.value as EconomicNature | "")}
        >
          <option value="">Todas</option>
          {Object.entries(natureLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Estado da categoria"
          value={status}
          onChange={(e) => setStatus(e.target.value as ResourceStatus | "")}
        >
          <option value="">Todos</option>
          <option value="active">Ativa</option>
          <option value="inactive">Inativa</option>
        </SelectField>
      </div>
      {state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <Failure error={state.error} retry={state.reload} />
      ) : categories.length === 0 ? (
        <Empty />
      ) : (
        <FinancialTable
          caption="Categorias financeiras"
          headers={[
            "Categoria e hierarquia",
            "Natureza",
            "Estado",
            "Origem",
            "Ações",
          ]}
        >
          {categories.map((c) => (
            <TableRow key={c.public_id}>
              <TableCell>{categoryPath(c, state.data)}</TableCell>
              <TableCell>{natureLabels[c.nature]}</TableCell>
              <TableCell>
                {c.status === "active" ? "Ativa" : "Inativa"}
              </TableCell>
              <TableCell>
                {c.is_default ? "Estrutura inicial" : "Personalizada"}
              </TableCell>
              <TableCell>
                {canWrite && (
                  <StatusAction
                    key={c.public_id + ":" + c.version}
                    name={c.name}
                    status={c.status}
                    update={() =>
                      api.categories.update(c.public_id, {
                        version: c.version,
                        status: c.status === "active" ? "inactive" : "active",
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
                )}
                {canWrite && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCreating(false);
                      setEditing(c.public_id);
                    }}
                  >
                    Editar <span className="sr-only">{c.name}</span>
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </FinancialTable>
      )}
    </PageContent>
  );
}
