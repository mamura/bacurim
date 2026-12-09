"use client";
import type {
  FinancialAccount,
  FinancialCategory,
} from "@shared/financial/contracts";
import type { ImportBatch, ImportRow } from "@shared/financial/planning";
import { isUuid } from "@shared/financial/planning";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { NativeSelect } from "@shared/ui/select";
import { useState } from "react";

import { importFields } from "../model/import-fields";
import { LifecycleAction } from "./lifecycle-action";
import { useWorkspace } from "./workspace";
export function ImportMappingEditor({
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
  const { canWrite } = useWorkspace();
  const [columns, setColumns] = useState<Record<string, string>>(
    batch.mapping?.columns ?? {},
  );
  const [defaults, setDefaults] = useState<Record<string, string>>(
    batch.mapping?.defaults ?? { currency: "BRL" },
  );
  const [dateFormat, setDateFormat] = useState(
      batch.mapping?.date_format ?? "Y-m-d",
    ),
    [amountFormat, setAmountFormat] = useState(
      batch.mapping?.amount_format ?? "decimal_dot",
    );
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>(
      batch.mapping?.category_map ?? {},
    ),
    [accountMap, setAccountMap] = useState<Record<string, string>>(
      batch.mapping?.account_map ?? {},
    );
  const locked = !canWrite || (batch.counts.confirmed ?? 0) > 0;
  const missing = importFields.filter(
    (f) => f.required && !columns[f.name] && !defaults[f.name]?.trim(),
  );
  const usable = Object.values(columns).some(Boolean) && missing.length === 0;
  const clean = (v: Record<string, string>) =>
    Object.fromEntries(
      Object.entries(v).filter(([, value]) => value.trim() !== ""),
    );
  return (
    <details className="rounded border border-border p-4" open={!batch.mapping}>
      <summary className="cursor-pointer font-semibold">
        Mapeamento de colunas e formatos
      </summary>
      <div className="mt-4 space-y-4">
        <p>
          Escolha uma coluna ou um valor padrão por campo. Categoria e conta
          podem ser associadas pelos rótulos do arquivo. Conta e data efetiva
          juntas solicitam realização integral; sem esse par será criada somente
          a expectativa.
        </p>
        {locked && (
          <p>
            Mapeamento em consulta. Lotes com linhas confirmadas preservam a
            interpretação original.
          </p>
        )}
        <fieldset disabled={locked} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Formato de datas">
              {(p) => (
                <NativeSelect
                  {...p}
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                >
                  <option value="Y-m-d">Ano-mês-dia (2026-12-09)</option>
                  <option value="d/m/Y">Dia/mês/ano (09/12/2026)</option>
                  <option value="excel">Serial Excel 1900</option>
                </NativeSelect>
              )}
            </FormField>
            <FormField label="Formato de valores">
              {(p) => (
                <NativeSelect
                  {...p}
                  value={amountFormat}
                  onChange={(e) => setAmountFormat(e.target.value)}
                >
                  <option value="decimal_dot">Ponto decimal (100.25)</option>
                  <option value="decimal_comma">
                    Vírgula decimal (100,25)
                  </option>
                </NativeSelect>
              )}
            </FormField>
          </div>
          {importFields.map((f) => (
            <div
              key={f.name}
              className="grid gap-3 border-b border-border pb-4 sm:grid-cols-2"
            >
              <FormField
                label={"Coluna: " + f.label}
                description={
                  f.required
                    ? "Obrigatório por coluna ou valor padrão."
                    : "Opcional."
                }
              >
                {(p) => (
                  <NativeSelect
                    {...p}
                    value={columns[f.name] ?? ""}
                    onChange={(e) =>
                      setColumns({ ...columns, [f.name]: e.target.value })
                    }
                  >
                    <option value="">Usar padrão / não importar</option>
                    {batch.columns.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </FormField>
              <FormField label={"Padrão: " + f.label}>
                {(p) =>
                  f.name === "category_public_id" ||
                  f.name === "account_public_id" ? (
                    <NativeSelect
                      {...p}
                      disabled={!!columns[f.name]}
                      value={defaults[f.name] ?? ""}
                      onChange={(e) =>
                        setDefaults({ ...defaults, [f.name]: e.target.value })
                      }
                    >
                      <option value="">Sem padrão</option>
                      {(f.name === "category_public_id"
                        ? categories.filter((c) => c.status === "active")
                        : accounts.filter((a) => a.status === "active")
                      ).map((x) => (
                        <option key={x.public_id} value={x.public_id}>
                          {x.name}
                        </option>
                      ))}
                    </NativeSelect>
                  ) : f.name === "nature" ? (
                    <NativeSelect
                      {...p}
                      disabled={!!columns[f.name]}
                      value={defaults[f.name] ?? ""}
                      onChange={(e) =>
                        setDefaults({ ...defaults, [f.name]: e.target.value })
                      }
                    >
                      <option value="">Sem padrão</option>
                      <option value="income">Receita</option>
                      <option value="cost">Custo</option>
                      <option value="expense">Despesa</option>
                    </NativeSelect>
                  ) : (
                    <Input
                      {...p}
                      disabled={!!columns[f.name]}
                      value={defaults[f.name] ?? ""}
                      onChange={(e) =>
                        setDefaults({ ...defaults, [f.name]: e.target.value })
                      }
                    />
                  )
                }
              </FormField>
            </div>
          ))}
          {(["category_public_id", "account_public_id"] as const).map(
            (field) => {
              const labels = [
                ...new Set(
                  rows
                    .map((r) => r.raw[columns[field]])
                    .filter((v) => v && !isUuid(v)),
                ),
              ];
              const mapping =
                field === "category_public_id" ? categoryMap : accountMap;
              return (
                labels.length > 0 && (
                  <details key={field}>
                    <summary>
                      Associar{" "}
                      {field === "category_public_id" ? "categorias" : "contas"}{" "}
                      do arquivo ({labels.length})
                    </summary>
                    <div className="mt-3 space-y-3">
                      {labels.map((label) => (
                        <FormField key={label} label={"Associar " + label}>
                          {(p) => (
                            <NativeSelect
                              {...p}
                              value={mapping[label] ?? ""}
                              onChange={(e) =>
                                field === "category_public_id"
                                  ? setCategoryMap({
                                      ...categoryMap,
                                      [label]: e.target.value,
                                    })
                                  : setAccountMap({
                                      ...accountMap,
                                      [label]: e.target.value,
                                    })
                              }
                            >
                              <option value="">Não associado</option>
                              {(field === "category_public_id"
                                ? categories
                                : accounts
                              )
                                .filter((x) => x.status === "active")
                                .map((x) => (
                                  <option key={x.public_id} value={x.public_id}>
                                    {x.name}
                                  </option>
                                ))}
                            </NativeSelect>
                          )}
                        </FormField>
                      ))}
                    </div>
                  </details>
                )
              );
            },
          )}
        </fieldset>
        <h3 className="font-semibold">Amostra do arquivo</h3>
        {rows.slice(0, 3).map((r) => (
          <p key={r.public_id} className="break-words">
            Linha {r.row_number}:{" "}
            {batch.columns.map((c) => c + ": " + (r.raw[c] ?? "")).join(" · ")}
          </p>
        ))}
        {!usable && !locked && (
          <p role="status">
            Mapeie ao menos uma coluna e preencha:{" "}
            {missing.map((f) => f.label).join(", ") || "uma coluna do arquivo"}.
          </p>
        )}
        {!locked && usable && (
          <LifecycleAction
            label="Salvar mapeamento e recalcular prévia"
            description="O mapeamento será salvo no lote e os candidatos serão reavaliados. Nenhum lançamento será criado nesta etapa."
            path={"imports/" + batch.public_id + "/mapping"}
            fixed={{
              version: batch.version,
              mapping: {
                columns: clean(columns),
                defaults: clean(defaults),
                date_format: dateFormat,
                amount_format: amountFormat,
                category_map: clean(categoryMap),
                account_map: clean(accountMap),
              },
            }}
            onDone={reload}
          />
        )}
      </div>
    </details>
  );
}
