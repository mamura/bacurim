"use client";

import type { EconomicNature } from "@shared/financial/contracts";
import { financialError } from "@shared/financial/errors";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { natureLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import { ErrorState } from "@shared/ui/error-state";
import { PageContent } from "@shared/ui/page-content";
import { PageLoading } from "@shared/ui/page-loading";
import { RefreshCw } from "lucide-react";
import { useCallback } from "react";

import { EventForm } from "./event-form";
import { FinancialWorkspace, useWorkspace } from "./workspace";

interface EventRegistrationPageProps {
  nature?: EconomicNature;
}

export function EventRegistrationPage({
  nature = "income",
}: EventRegistrationPageProps) {
  return (
    <FinancialWorkspace>
      <RegistrationContent nature={nature} />
    </FinancialWorkspace>
  );
}

function RegistrationContent({ nature }: { nature: EconomicNature }) {
  const { api, base, canWrite } = useWorkspace();

  const load = useCallback(
    (signal: AbortSignal) => allCategories(api, signal),
    [api],
  );

  const state = useFinancialQuery(load);

  const title = "Registrar " + natureLabels[nature].toLowerCase();

  return (
    <PageContent
      title={title}
      breadcrumbs={[
        {
          label: "Financeiro",
          href: base,
        },
        {
          label: "Eventos econômicos",
          href: base + "/events",
        },
        {
          label: title,
        },
      ]}
      description="Registre o fato econômico por competência e defina seu vencimento, sem alterar o caixa."
    >
      {!canWrite ? (
        <Alert variant="warning" title="Acesso restrito">
          Seu papel permite consultar, mas não registrar eventos.
        </Alert>
      ) : state.status === "loading" ? (
        <PageLoading />
      ) : state.status === "error" ? (
        <ErrorState
          title="Não foi possível carregar as categorias"
          description={financialError(state.error)}
        >
          <Button
            type="button"
            variant="outline"
            color="neutral"
            startIcon={<RefreshCw size={16} />}
            onClick={state.reload}
          >
            Tentar novamente
          </Button>
        </ErrorState>
      ) : (
        <EventForm categories={state.data} nature={nature} />
      )}
    </PageContent>
  );
}
