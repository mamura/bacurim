"use client";
import type {
  FinancialAccount,
  FinancialCategory,
} from "@shared/financial/contracts";
import type { ImportBatch, ImportRow } from "@shared/financial/planning";
import {
  formatDate,
  formatMoney,
  parseMoney,
  validCivilDate,
} from "@shared/financial/values";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { FormField } from "@shared/ui/form-field";
import { Pagination } from "@shared/ui/pagination";
import { NativeSelect } from "@shared/ui/select";
import Link from "next/link";
import { useState } from "react";

import { importFields, importStatusLabels } from "../model/import-fields";
import type { OperationField } from "./lifecycle-action";
import { LifecycleAction } from "./lifecycle-action";
import { useWorkspace } from "./workspace";
const diagnostics: Record<string, string> = {
  "import.possible_duplicate":
    "Possível duplicata: revise e autorize explicitamente se for um registro distinto.",
  "import.normalization":
    "Não foi possível interpretar datas ou valores. Revise o formato ou corrija a linha.",
  "financial.category_inactive": "Categoria inativa ou incompatível.",
  "financial.not_found": "Referência financeira não encontrada nesta empresa.",
  "financial.invalid": "Revise os campos financeiros.",
};
function messages(v: unknown): string[] {
  if (typeof v === "string") return [diagnostics[v] ?? v];
  if (Array.isArray(v)) return v.flatMap(messages);
  if (v && typeof v === "object") return Object.values(v).flatMap(messages);
  return [];
}
export function ImportPreview({
  batch,
  rows,
  categories,
  accounts,
  reload,
}: {
  batch: ImportBatch;
  rows: ImportRow[];
  categories: FinancialCategory[];
  accounts: FinancialAccount[];
  reload: () => void;
}) {
  const { base } = useWorkspace();
  const [filter, setFilter] = useState("all"),
    [page, setPage] = useState(1);
  const filtered = rows.filter(
    (r) =>
      filter === "all" ||
      (filter === "duplicate" && r.possible_duplicate) ||
      r.status === filter,
  );
  const last = Math.max(1, Math.ceil(filtered.length / 20)),
    current = Math.min(page, last);
  return (
    <section className="space-y-4" aria-label="Prévia e diagnósticos">
      <h2 className="heading-md">Prévia e correção de linhas</h2>
      <FormField label="Filtrar diagnósticos do lote">
        {(p) => (
          <NativeSelect
            {...p}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">Todas as linhas</option>
            <option value="invalid">Com erros</option>
            <option value="duplicate">Possíveis duplicatas</option>
            <option value="ready">Elegíveis</option>
            <option value="confirmed">Confirmadas</option>
            <option value="unmapped">Sem mapeamento</option>
          </NativeSelect>
        )}
      </FormField>
      <p role="status">
        {filtered.length} linhas neste filtro, de {rows.length} no lote.
      </p>
      {!filtered.length && <p>Nenhuma linha corresponde ao filtro.</p>}
      {filtered.slice((current - 1) * 20, current * 20).map((row) => {
        const fields: OperationField[] = importFields.map((f) => ({
          name: f.name,
          label:
            f.name === "currency"
              ? "Moeda dos valores corrigidos (somente BRL)"
              : f.label,
          required: f.name === "currency" ? true : f.required,
          value:
            row.candidate?.[f.name] ?? (f.name === "currency" ? "BRL" : ""),
          ...(f.name === "currency"
            ? {
                options: [{ value: "BRL", label: "BRL — valores em reais" }],
                validate: (v: string) =>
                  v === "BRL"
                    ? undefined
                    : "Apenas valores em BRL são aceitos; revise a origem antes de escolher a moeda.",
              }
            : f.name === "nature"
              ? {
                  options: [
                    { value: "income", label: "Receita" },
                    { value: "cost", label: "Custo" },
                    { value: "expense", label: "Despesa" },
                  ],
                }
              : f.name === "category_public_id"
                ? {
                    options: categories
                      .filter((c) => c.status === "active")
                      .map((c) => ({ value: c.public_id, label: c.name })),
                  }
                : f.name === "account_public_id"
                  ? {
                      options: accounts
                        .filter((a) => a.status === "active")
                        .map((a) => ({ value: a.public_id, label: a.name })),
                    }
                  : {}),
          ...(f.name.endsWith("_date")
            ? {
                type: "date" as const,
                validate: (v: string) =>
                  validCivilDate(v) ? undefined : "Data inválida.",
              }
            : f.name === "amount"
              ? {
                  validate: (v: string) =>
                    parseMoney(v) === v
                      ? undefined
                      : "Informe valor positivo com duas casas decimais.",
                }
              : {}),
        }));
        if (row.possible_duplicate)
          fields.push({
            name: "accept_duplicate",
            label: "Revisão da possível duplicata",
            value: row.accept_duplicate ? "yes" : "no",
            options: [
              { value: "no", label: "Não autorizar duplicata" },
              {
                value: "yes",
                label: "Revisei e autorizo esta linha como registro distinto",
              },
            ],
          });
        const candidate = row.candidate;
        return (
          <Card key={row.public_id}>
            <CardHeader>
              <CardTitle>
                Linha {row.row_number} —{" "}
                {importStatusLabels[row.status] ?? row.status}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {candidate && (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {importFields.map((f) => {
                    const value = candidate[f.name];
                    return (
                      <div key={f.name}>
                        <dt className="text-sm">{f.label}</dt>
                        <dd className="break-words font-medium">
                          {!value
                            ? "Não informado"
                            : f.name === "amount"
                              ? formatMoney(parseMoney(value) ?? value)
                              : f.name.endsWith("_date")
                                ? formatDate(value)
                                : f.name === "category_public_id"
                                  ? (categories.find(
                                      (c) => c.public_id === value,
                                    )?.name ?? value)
                                  : f.name === "account_public_id"
                                    ? (accounts.find(
                                        (a) => a.public_id === value,
                                      )?.name ?? value)
                                    : value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
              {row.possible_duplicate && (
                <p>
                  Possível duplicata —{" "}
                  {row.accept_duplicate
                    ? "revisada e autorizada"
                    : "exige revisão explícita antes da confirmação"}
                  .
                </p>
              )}
              {messages(row.errors).map((message, i) => (
                <p key={i} className="break-words">
                  {message}
                </p>
              ))}
              <details>
                <summary>Dados originais da linha</summary>
                <p className="break-words">
                  {Object.entries(row.raw)
                    .map(([k, v]) => k + ": " + v)
                    .join(" · ")}
                </p>
              </details>
              {row.status !== "confirmed" && batch.mapping && (
                <LifecycleAction
                  label={"Corrigir linha " + row.row_number}
                  description="Os campos desta linha serão revalidados. Revisar a linha não cria lançamentos. Conta e data efetiva juntas solicitam realização integral somente na confirmação posterior."
                  path={"imports/" + batch.public_id + "/rows/" + row.public_id}
                  method="PATCH"
                  fields={fields}
                  buildBody={(values) => ({
                    version: batch.version,
                    candidate: {
                      ...Object.fromEntries(
                        importFields
                          .filter((f) => f.required || values[f.name]?.trim())
                          .map((f) => [f.name, values[f.name]?.trim() ?? ""]),
                      ),
                    },
                    accept_duplicate: values.accept_duplicate === "yes",
                  })}
                  onDone={reload}
                />
              )}
              {row.status === "confirmed" &&
                typeof row.result?.event_public_id === "string" && (
                  <Link
                    className="underline"
                    href={base + "/events/" + row.result.event_public_id}
                  >
                    Consultar lançamento criado da linha {row.row_number}
                  </Link>
                )}
            </CardContent>
          </Card>
        );
      })}
      <Pagination
        page={current}
        last={last}
        total={filtered.length}
        onPage={setPage}
      />
    </section>
  );
}
