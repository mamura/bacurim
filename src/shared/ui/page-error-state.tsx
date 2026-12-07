"use client";

import { Button } from "@shared/ui/button";
import { ErrorState } from "@shared/ui/error-state";
import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

interface PageErrorStateProps {
  onRetry: () => void;
  children?: ReactNode;
}

export function PageErrorState({ onRetry, children }: PageErrorStateProps) {
  return (
    <ErrorState
      title="Não foi possível carregar esta página"
      description="Tente novamente. Se o problema continuar, retorne à página anterior."
      headingLevel={1}
      className="mx-auto max-w-4xl py-16"
    >
      <Button
        type="button"
        startIcon={<RefreshCw size={16} />}
        onClick={onRetry}
      >
        Tentar novamente
      </Button>

      {children}
    </ErrorState>
  );
}
