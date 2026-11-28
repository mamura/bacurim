"use client";
import type { ResourceStatus } from "@shared/financial/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "bacurim-ui";
import { useState } from "react";

import { useMutation } from "../hooks/use-mutation";
import { Failure } from "./presentation";
export function StatusAction({
  name,
  status,
  update,
  onDone,
  onReload,
}: {
  name: string;
  status: ResourceStatus;
  update: () => Promise<unknown>;
  onDone: () => void;
  onReload: () => void;
}) {
  const [open, setOpen] = useState(false);
  const mutation = useMutation(() => {
    setOpen(false);
    onDone();
  });
  const verb = status === "active" ? "Desativar" : "Reativar";
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!mutation.pending) setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          {verb} <span className="sr-only">{name}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={!mutation.pending}
        closeOnEscape={!mutation.pending}
        closeOnOverlayClick={!mutation.pending}
      >
        <DialogHeader>
          <DialogTitle>
            {verb} {name}?
          </DialogTitle>
          <DialogDescription>
            {status === "active"
              ? "O registro continuará disponível no histórico. Desativar não exclui registros nem altera eventos anteriores."
              : "O registro voltará a ficar ativo."}
          </DialogDescription>
        </DialogHeader>
        {mutation.error != null && <Failure error={mutation.error} />}
        <DialogFooter>
          <Button
            variant="outline"
            disabled={mutation.pending}
            onClick={() => {
              setOpen(false);
              if (mutation.blocked) onReload();
            }}
          >
            Cancelar
          </Button>
          <Button
            disabled={mutation.pending || mutation.blocked}
            onClick={() => void mutation.run(update)}
          >
            {mutation.pending
              ? "Aguarde..."
              : "Confirmar " + verb.toLowerCase()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
