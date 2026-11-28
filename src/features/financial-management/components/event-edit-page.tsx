"use client";
import {
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { PageContent } from "@shared/ui/page-content";
import { useCallback } from "react";

import { EventForm } from "./event-form";
import { Failure, Loading } from "./presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function EventEditPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <EditContent id={id} />
    </FinancialWorkspace>
  );
}
function EditContent({ id }: { id: string }) {
  const { api, canWrite } = useWorkspace();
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
      description="Atualize os dados permitidos preservando a origem e os compromissos relacionados."
    >
      {!canWrite ? (
        <p role="alert">Seu papel não permite editar eventos.</p>
      ) : state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <Failure error={state.error} retry={state.reload} />
      ) : !state.data.event.editable ? (
        <p role="alert">
          Este registro possui histórico protegido e não pode ser editado
          diretamente.
        </p>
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
