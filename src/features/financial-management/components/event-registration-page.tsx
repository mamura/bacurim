"use client";
import type { EconomicNature } from "@shared/financial/contracts";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { natureLabels } from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import { useCallback } from "react";

import { EventForm } from "./event-form";
import { Failure, Loading } from "./presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function EventRegistrationPage({
  nature = "income",
}: {
  nature?: EconomicNature;
}) {
  return (
    <FinancialWorkspace>
      <RegistrationContent nature={nature} />
    </FinancialWorkspace>
  );
}
function RegistrationContent({ nature }: { nature: EconomicNature }) {
  const { api, canWrite } = useWorkspace();
  const load = useCallback(
    (signal: AbortSignal) => allCategories(api, signal),
    [api],
  );
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title={"Registrar " + natureLabels[nature].toLowerCase()}
      description="Registre o fato econômico por competência e defina seu vencimento, sem alterar o caixa."
    >
      {!canWrite ? (
        <p role="alert">
          Seu papel permite consultar, mas não registrar eventos.
        </p>
      ) : state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <Failure error={state.error} retry={state.reload} />
      ) : (
        <EventForm categories={state.data} nature={nature} />
      )}
    </PageContent>
  );
}
