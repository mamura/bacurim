"use client";
import { allowedParents, categoryPath } from "@shared/financial/categories";
import type {
  EconomicNature,
  FinancialCategory,
} from "@shared/financial/contracts";
import { natureLabels } from "@shared/financial/values";
import { Button } from "bacurim-ui";
import { useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import { Failure, Field, SelectField } from "./presentation";
import { useWorkspace } from "./workspace";
export function CategoryForm({
  category,
  categories,
  onDone,
  onCancel,
}: {
  category?: FinancialCategory;
  categories: FinancialCategory[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const { api, canWrite } = useWorkspace();
  const [name, setName] = useState(category?.name ?? "");
  const [nature, setNature] = useState<EconomicNature>(
    category?.nature ?? "income",
  );
  const [parent, setParent] = useState(category?.parent_public_id ?? "");
  const [invalid, setInvalid] = useState(false);
  const mutation = useMutation(onDone);
  const parents = allowedParents(categories, nature, category?.public_id);
  return (
    <section className="rounded border border-border bg-white p-5">
      <h2 className="heading-md mb-4">
        {category ? "Editar categoria" : "Nova categoria"}
      </h2>
      <form
        aria-label="Dados da categoria"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || /[\u0000-\u001f\u007f]/.test(name)) {
            setInvalid(true);
            return;
          }
          if (canWrite)
            void mutation.run(() =>
              category
                ? api.categories.update(category.public_id, {
                    name: name.trim(),
                    version: category.version,
                    ...(parent !== (category.parent_public_id ?? "")
                      ? { parent_public_id: parent || null }
                      : {}),
                    ...(nature !== category.nature ? { nature } : {}),
                  })
                : api.categories.create({
                    name: name.trim(),
                    nature,
                    parent_public_id: parent || null,
                  }),
            );
        }}
      >
        {mutation.error != null && <Failure error={mutation.error} />}
        <fieldset
          disabled={mutation.pending || mutation.blocked || !canWrite}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field
            label="Nome da categoria"
            autoFocus
            required
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={
              invalid ? "Informe um nome válido." : mutation.fieldError("name")
            }
          />
          <SelectField
            label="Natureza"
            value={nature}
            onChange={(e) => {
              setNature(e.target.value as EconomicNature);
              setParent("");
            }}
          >
            {Object.entries(natureLabels).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Categoria superior"
            value={parent}
            onChange={(e) => setParent(e.target.value)}
          >
            {category?.parent_public_id &&
              !parents.some((c) => c.public_id === category.parent_public_id) &&
              parent === category.parent_public_id && (
                <option value={parent}>
                  Manter categoria superior atual (inativa)
                </option>
              )}
            <option value="">Sem categoria superior</option>
            {parents.map((c) => (
              <option key={c.public_id} value={c.public_id}>
                {categoryPath(c, categories)}
              </option>
            ))}
          </SelectField>
        </fieldset>
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={mutation.pending || mutation.blocked || !canWrite}
          >
            {mutation.pending ? "Salvando..." : "Salvar categoria"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={mutation.pending}
            onClick={onCancel}
          >
            {mutation.blocked ? "Descartar e recarregar" : "Cancelar"}
          </Button>
        </div>
      </form>
    </section>
  );
}
