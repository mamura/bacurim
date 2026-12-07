"use client";

import { financialError } from "@shared/financial/errors";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { Alert } from "@shared/ui/alert";
import { Button } from "@shared/ui/button";
import { ErrorState } from "@shared/ui/error-state";
import { PageContent } from "@shared/ui/page-content";
import { PageLoading } from "@shared/ui/page-loading";
import { RefreshCw } from "lucide-react";
import { useCallback } from "react";

import { EventForm } from "./event-form";
import { FinancialWorkspace, useWorkspace } from "./workspace";

interface EventEditPageProps {
  id: string;
}

export function EventEditPage({ id }: EventEditPageProps) {
  return (
    <FinancialWorkspace>
      <EditContent id={id} />
    </FinancialWorkspace>
  );
}

function EditContent({ id }: EventEditPageProps) {
  const { api, base, canWrite } = useWorkspace();

  const load = useCallback(
    async (signal: AbortSignal) => {
      const [event, categories] = await Promise.all([
        api.events.get(id),
        allCategories(api, signal),
      ]);

      return { event, categories };
    },
    [api, id],
  );

  const state = useFinancialQuery(load);

  return (
    <PageContent
      title="Editar evento econômico"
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
          label: "Detalhes do evento",
          href: base + "/events/" + id,
        },
        {
          label: "Editar evento",
        },
      ]}
      description="Atualize os dados permitidos preservando a origem e os compromissos relacionados."
    >
      {!canWrite ? (
        <Alert variant="warning" title="Acesso restrito">
          Seu papel não permite editar eventos.
        </Alert>
      ) : state.status === "loading" ? (
        <PageLoading />
      ) : state.status === "error" ? (
        <ErrorState
          title="Não foi possível carregar o evento"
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
      ) : !state.data.event.editable ? (
        <Alert variant="warning" title="Histórico protegido">
          Este registro possui histórico protegido e não pode ser editado
          diretamente.
        </Alert>
      ) : (
        <EventForm
          key={state.data.event.public_id + ":" + state.data.event.version}
          event={state.data.event}
          categories={state.data.categories}
        />
      )}
    </PageContent>
  );
}
