"use client";
import { financialError } from "@shared/financial/errors";
import { Button } from "@shared/ui/button";
export function QueryNotice({
  state,
  reload,
}: {
  state: { status: string; error?: unknown };
  reload: () => void;
}) {
  if (state.status === "ready") return null;
  return (
    <div
      role={state.status === "error" ? "alert" : "status"}
      className="space-y-3"
    >
      <p>
        {state.status === "error"
          ? financialError(state.error)
          : "Carregando dados…"}
      </p>
      {state.status === "error" && (
        <Button type="button" onClick={reload}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
