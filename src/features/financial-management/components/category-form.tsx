"use client";

import { allowedParents, categoryPath } from "@shared/financial/categories";
import type {
  EconomicNature,
  FinancialCategory,
} from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { natureLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import {
  DialogBody,
  DialogContent,
  type DialogContentProps,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/ui/dialog";
import { FormField } from "@shared/ui/form-field";
import { Input } from "@shared/ui/input";
import { NativeSelect } from "@shared/ui/select";
import { Save } from "lucide-react";
import { useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import { useWorkspace } from "./workspace";

interface CategoryFormProps {
  category?: FinancialCategory;
  categories: FinancialCategory[];
  onDone: () => void;
  onCancel: () => void;
  onCloseAutoFocus?: DialogContentProps["onCloseAutoFocus"];
}

export function CategoryForm({
  category,
  categories,
  onDone,
  onCancel,
  onCloseAutoFocus,
}: CategoryFormProps) {
  const { api, canWrite } = useWorkspace();

  const [name, setName] = useState(category?.name ?? "");

  const [nature, setNature] = useState<EconomicNature>(
    category?.nature ?? "income",
  );

  const [parent, setParent] = useState(category?.parent_public_id ?? "");

  const [invalid, setInvalid] = useState(false);

  const mutation = useMutation(onDone);

  const parents = allowedParents(categories, nature, category?.public_id);

  const disabled = mutation.pending || mutation.blocked || !canWrite;

  const preserveCurrentParent =
    category?.parent_public_id &&
    parent === category.parent_public_id &&
    !parents.some((item) => item.public_id === category.parent_public_id);

  return (
    <DialogContent
      size="md"
      showCloseButton={!mutation.pending}
      closeOnEscape={!mutation.pending}
      closeOnOutsideClick={false}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <DialogHeader>
        <DialogTitle>
          {category ? "Editar categoria" : "Nova categoria"}
        </DialogTitle>

        <DialogDescription>
          {category
            ? "Atualize os dados e a classificação da categoria financeira."
            : "Crie uma categoria para classificar os eventos econômicos da empresa."}
        </DialogDescription>
      </DialogHeader>

      <form
        aria-label="Dados da categoria"
        aria-busy={mutation.pending}
        onSubmit={(event) => {
          event.preventDefault();

          if (disabled) {
            return;
          }

          if (!name.trim() || /[\u0000-\u001f\u007f]/.test(name)) {
            setInvalid(true);
            return;
          }

          setInvalid(false);

          void mutation.run(() =>
            category
              ? api.categories.update(category.public_id, {
                  name: name.trim(),
                  version: category.version,

                  ...(parent !== (category.parent_public_id ?? "")
                    ? {
                        parent_public_id: parent || null,
                      }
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
        <DialogBody className="space-y-4">
          {mutation.error != null && (
            <Alert variant="error">{financialError(mutation.error)}</Alert>
          )}

          <fieldset disabled={disabled} className="min-w-0 space-y-4">
            <legend className="sr-only">Dados da categoria financeira</legend>

            <FormField
              label="Nome da categoria"
              required
              error={
                invalid
                  ? "Informe um nome válido."
                  : mutation.fieldError("name")
              }
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  autoFocus
                  disabled={disabled}
                  maxLength={255}
                  placeholder="Ex.: Prestação de serviços"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setInvalid(false);
                  }}
                />
              )}
            </FormField>

            <FormField
              label="Natureza"
              required
              error={mutation.fieldError("nature")}
            >
              {(fieldProps) => (
                <NativeSelect
                  {...fieldProps}
                  disabled={disabled}
                  value={nature}
                  onChange={(event) => {
                    setNature(event.target.value as EconomicNature);

                    setParent("");
                  }}
                >
                  {Object.entries(natureLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>

            <FormField
              label="Categoria superior"
              description="Opcional. Selecione uma categoria superior para organizar a hierarquia."
              error={mutation.fieldError("parent_public_id")}
            >
              {(fieldProps) => (
                <NativeSelect
                  {...fieldProps}
                  disabled={disabled}
                  value={parent}
                  onChange={(event) => setParent(event.target.value)}
                >
                  {preserveCurrentParent && (
                    <option value={parent}>
                      Manter categoria superior atual (inativa)
                    </option>
                  )}

                  <option value="">Sem categoria superior</option>

                  {parents.map((item) => (
                    <option key={item.public_id} value={item.public_id}>
                      {categoryPath(item, categories)}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>
          </fieldset>
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            color="neutral"
            disabled={mutation.pending}
            onClick={onCancel}
          >
            {mutation.blocked ? "Descartar e recarregar" : "Cancelar"}
          </Button>

          <Button
            type="submit"
            loading={mutation.pending}
            disabled={disabled}
            startIcon={
              mutation.pending ? undefined : (
                <Save size={16} aria-hidden="true" />
              )
            }
          >
            {mutation.pending ? "Salvando..." : "Salvar categoria"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
