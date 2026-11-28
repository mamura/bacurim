"use client";
import { Button } from "bacurim-ui";

import { useMutation } from "../hooks/use-mutation";
import { Failure } from "./presentation";
import { useWorkspace } from "./workspace";
export function CategoryInitialization({ onDone }: { onDone: () => void }) {
  const { api, canWrite } = useWorkspace();
  const mutation = useMutation(onDone);
  if (!canWrite) return null;
  return (
    <div className="space-y-3 rounded border border-border p-4">
      <p>
        Você pode adicionar as categorias iniciais Receitas, Custos e Despesas.
        Suas personalizações serão preservadas.
      </p>
      <Button
        variant="outline"
        disabled={mutation.pending || mutation.blocked}
        onClick={() => void mutation.run(api.categories.initialize)}
      >
        {mutation.pending ? "Adicionando..." : "Adicionar categorias iniciais"}
      </Button>
      {mutation.error != null && (
        <Failure error={mutation.error} retry={onDone} />
      )}
    </div>
  );
}
