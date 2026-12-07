"use client";

import type { FinancialCategory } from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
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
import { ErrorState } from "@shared/ui/error-state";
import { Skeleton } from "@shared/ui/skeleton";
import { RefreshCw } from "lucide-react";
import { useCallback } from "react";

import { CategoryForm } from "./category-form";
import { useWorkspace } from "./workspace";

interface CategoryEditorProps {
  id: string;
  categories: FinancialCategory[];
  onDone: () => void;
  onCancel: () => void;
  onCloseAutoFocus?: DialogContentProps["onCloseAutoFocus"];
}

export function CategoryEditor({
  id,
  categories,
  onDone,
  onCancel,
  onCloseAutoFocus,
}: CategoryEditorProps) {
  const { api } = useWorkspace();

  const load = useCallback(() => api.categories.get(id), [api, id]);

  const state = useFinancialQuery(load);

  if (state.status === "loading") {
    return (
      <DialogContent
        size="md"
        closeOnOutsideClick={false}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle>Editar categoria</DialogTitle>

          <DialogDescription>
            Carregando os dados da categoria financeira.
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          <div role="status" aria-busy="true" className="space-y-4">
            <span className="sr-only">Carregando dados da categoria...</span>

            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-10 w-full" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            color="neutral"
            onClick={onCancel}
          >
            Cancelar
          </Button>

          <Skeleton className="h-10 w-36" />
        </DialogFooter>
      </DialogContent>
    );
  }

  if (state.status === "error") {
    return (
      <DialogContent
        size="md"
        closeOnOutsideClick={false}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle>Editar categoria</DialogTitle>

          <DialogDescription>
            Atualize os dados da categoria financeira.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="p-0">
          <ErrorState
            title="Não foi possível carregar a categoria"
            description={financialError(state.error)}
          />
        </DialogBody>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            color="neutral"
            onClick={onCancel}
          >
            Cancelar
          </Button>

          <Button
            type="button"
            startIcon={<RefreshCw size={16} />}
            onClick={state.reload}
          >
            Tentar novamente
          </Button>
        </DialogFooter>
      </DialogContent>
    );
  }

  return (
    <CategoryForm
      key={state.data.public_id + ":" + state.data.version}
      category={state.data}
      categories={categories}
      onDone={onDone}
      onCancel={onCancel}
      onCloseAutoFocus={onCloseAutoFocus}
    />
  );
}
