"use client";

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

import { AccountForm } from "./account-form";
import { useWorkspace } from "./workspace";

interface AccountEditorProps {
  id: string;
  onDone: () => void;
  onCancel: () => void;
  onCloseAutoFocus?: DialogContentProps["onCloseAutoFocus"];
}

export function AccountEditor({
  id,
  onDone,
  onCancel,
  onCloseAutoFocus,
}: AccountEditorProps) {
  const { api } = useWorkspace();

  const load = useCallback(() => api.accounts.get(id), [api, id]);

  const state = useFinancialQuery(load);

  if (state.status === "loading") {
    return (
      <DialogContent
        size="md"
        closeOnOutsideClick={false}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle>Editar conta</DialogTitle>

          <DialogDescription>
            Carregando os dados da conta financeira.
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          <div role="status" aria-busy="true" className="space-y-4">
            <span className="sr-only">Carregando dados da conta...</span>

            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />

              <Skeleton className="h-10 w-full" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />

              <Skeleton className="h-10 w-full" />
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

          <Skeleton className="h-10 w-32" />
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
          <DialogTitle>Editar conta</DialogTitle>

          <DialogDescription>
            Atualize os dados da conta financeira.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="p-0">
          <ErrorState
            title="Não foi possível carregar a conta"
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
    <AccountForm
      key={state.data.public_id + ":" + state.data.version}
      account={state.data}
      onDone={onDone}
      onCancel={onCancel}
      onCloseAutoFocus={onCloseAutoFocus}
    />
  );
}
