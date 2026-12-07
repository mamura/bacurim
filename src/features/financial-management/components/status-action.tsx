"use client";

import type { ResourceStatus } from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@shared/ui/dialog";
import { TableAction } from "@shared/ui/table";
import { Ban, CircleCheck } from "lucide-react";
import { useState } from "react";

import { useMutation } from "../hooks/use-mutation";

interface StatusActionProps {
  name: string;
  status: ResourceStatus;
  update: () => Promise<unknown>;
  onDone: () => void;
  onReload: () => void;
}

export function StatusAction({
  name,
  status,
  update,
  onDone,
  onReload,
}: StatusActionProps) {
  const [open, setOpen] = useState(false);

  const mutation = useMutation(() => {
    setOpen(false);
    onDone();
  });

  const isActive = status === "active";

  const verb = isActive ? "Desativar" : "Reativar";

  const Icon = isActive ? Ban : CircleCheck;

  const color = isActive ? "error" : "success";

  function closeDialog() {
    if (mutation.pending) {
      return;
    }

    setOpen(false);

    if (mutation.blocked) {
      onReload();
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (mutation.pending) {
          return;
        }

        if (nextOpen) {
          setOpen(true);
        } else {
          closeDialog();
        }
      }}
    >
      <DialogTrigger asChild>
        <TableAction
          label={`${verb} ${name}`}
          icon={<Icon size={16} />}
          color={color}
        />
      </DialogTrigger>

      <DialogContent
        size="sm"
        showCloseButton={!mutation.pending}
        closeOnEscape={!mutation.pending}
        closeOnOutsideClick={false}
      >
        <DialogHeader>
          <div
            aria-hidden="true"
            className={[
              "mb-3 flex size-11",
              "items-center justify-center",
              "rounded-full",
              isActive
                ? "bg-error-soft text-error"
                : "bg-success-soft text-success",
            ].join(" ")}
          >
            <Icon size={22} />
          </div>

          <DialogTitle className="break-words">
            {verb} {name}?
          </DialogTitle>

          <DialogDescription>
            {isActive
              ? "O registro continuará disponível no histórico. Desativar não exclui registros nem altera eventos anteriores."
              : "O registro voltará a ficar ativo."}
          </DialogDescription>
        </DialogHeader>

        {mutation.error != null && (
          <DialogBody>
            <Alert variant="error">{financialError(mutation.error)}</Alert>
          </DialogBody>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            color="neutral"
            disabled={mutation.pending}
            onClick={closeDialog}
          >
            {mutation.blocked ? "Fechar e recarregar" : "Cancelar"}
          </Button>

          <Button
            type="button"
            color={isActive ? "error" : "primary"}
            loading={mutation.pending}
            disabled={mutation.pending || mutation.blocked}
            onClick={() => void mutation.run(update)}
          >
            {mutation.pending
              ? "Aguarde..."
              : `Confirmar ${verb.toLowerCase()}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
