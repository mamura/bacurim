"use client";

import { financialError } from "@shared/financial/errors";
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
import { ArrowDownRight, ArrowUpRight, ListTree, Plus } from "lucide-react";

import { useMutation } from "../hooks/use-mutation";
import { useWorkspace } from "./workspace";

interface CategoryInitializationProps {
  onDone: () => void;
  onCancel: () => void;
  onCloseAutoFocus?: DialogContentProps["onCloseAutoFocus"];
}

export function CategoryInitialization({
  onDone,
  onCancel,
  onCloseAutoFocus,
}: CategoryInitializationProps) {
  const { api, canWrite } = useWorkspace();

  const mutation = useMutation(onDone);

  if (!canWrite) {
    return null;
  }

  return (
    <DialogContent
      size="md"
      showCloseButton={!mutation.pending}
      closeOnEscape={!mutation.pending}
      closeOnOutsideClick={false}
      onCloseAutoFocus={onCloseAutoFocus}
      aria-busy={mutation.pending}
    >
      <DialogHeader>
        <div
          aria-hidden="true"
          className="mb-3 flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary"
        >
          <ListTree size={22} />
        </div>

        <DialogTitle>Estrutura inicial de categorias</DialogTitle>

        <DialogDescription>
          Adicione uma estrutura básica para organizar os eventos econômicos da
          sua empresa.
        </DialogDescription>
      </DialogHeader>

      <DialogBody className="space-y-4">
        {mutation.error != null && (
          <Alert variant="error">{financialError(mutation.error)}</Alert>
        )}

        <ul className="space-y-4">
          <li className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-success-soft text-success"
            >
              <ArrowUpRight size={20} />
            </span>

            <div className="min-w-0">
              <p className="body-md font-medium text-text-primary">Receitas</p>

              <p className="body-sm text-text-secondary">
                Classificação das receitas da empresa.
              </p>
            </div>
          </li>

          <li className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-error-soft text-error"
            >
              <ArrowDownRight size={20} />
            </span>

            <div className="min-w-0">
              <p className="body-md font-medium text-text-primary">Custos</p>

              <p className="body-sm text-text-secondary">
                Classificação dos custos da atividade.
              </p>
            </div>
          </li>

          <li className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-error-soft text-error"
            >
              <ArrowDownRight size={20} />
            </span>

            <div className="min-w-0">
              <p className="body-md font-medium text-text-primary">Despesas</p>

              <p className="body-sm text-text-secondary">
                Classificação das despesas da empresa.
              </p>
            </div>
          </li>
        </ul>

        <Alert variant="info">
          Suas categorias personalizadas serão preservadas.
        </Alert>
      </DialogBody>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          color="neutral"
          disabled={mutation.pending}
          onClick={onCancel}
        >
          {mutation.blocked ? "Fechar e recarregar" : "Cancelar"}
        </Button>

        <Button
          type="button"
          loading={mutation.pending}
          disabled={mutation.pending || mutation.blocked || !canWrite}
          startIcon={
            mutation.pending ? undefined : <Plus size={16} aria-hidden="true" />
          }
          onClick={() => void mutation.run(api.categories.initialize)}
        >
          {mutation.pending
            ? "Adicionando..."
            : "Adicionar categorias iniciais"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
