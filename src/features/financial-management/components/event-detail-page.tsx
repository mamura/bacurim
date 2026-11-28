"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  formatDate,
  formatMoney,
  natureLabels,
} from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback, useState } from "react";

import { CommitmentTable } from "./commitment-table";
import { Empty, Failure, linkStyle, Loading, Pagination } from "./presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function EventDetailPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <DetailContent id={id} />
    </FinancialWorkspace>
  );
}
function DetailContent({ id }: { id: string }) {
  const { api, base, canWrite } = useWorkspace();
  const [page, setPage] = useState(1);
  const load = useCallback(async () => {
    const [event, commitments] = await Promise.all([
      api.events.get(id),
      api.commitments.forEvent(id, { page }),
    ]);
    return { event, commitments };
  }, [api, id, page]);
  const state = useFinancialQuery(load);
  return (
    <PageContent
      title="Detalhes do evento"
      description="O evento reconhece o fato econômico uma única vez, independentemente da quantidade de compromissos."
      actions={
        <Link className={linkStyle} href={base + "/events"}>
          Voltar aos eventos
        </Link>
      }
    >
      {state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <Failure error={state.error} retry={state.reload} />
      ) : (
        <>
          <h2 className="heading-md break-words">
            {state.data.event.description}
          </h2>
          <dl className="grid gap-5 rounded border border-border bg-white p-5 sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Natureza</dt>
              <dd>{natureLabels[state.data.event.nature]}</dd>
            </div>
            <div>
              <dt className="font-semibold">Valor econômico</dt>
              <dd>{formatMoney(state.data.event.amount)}</dd>
            </div>
            <div>
              <dt className="font-semibold">Competência</dt>
              <dd>{formatDate(state.data.event.competence_date)}</dd>
            </div>
            <div>
              <dt className="font-semibold">Categoria</dt>
              <dd>
                {state.data.event.category.name}
                {state.data.event.category.status === "inactive"
                  ? " (inativa · histórico preservado)"
                  : ""}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Origem</dt>
              <dd>Registro manual</dd>
            </div>
            <div className="break-all">
              <dt className="font-semibold">Identificador</dt>
              <dd>{state.data.event.public_id}</dd>
            </div>
            <div className="break-all">
              <dt className="font-semibold">Registrado por</dt>
              <dd>{state.data.event.created_by}</dd>
            </div>
            <div>
              <dt className="font-semibold">Criado em (UTC)</dt>
              <dd className="break-all">{state.data.event.created_at}</dd>
            </div>
          </dl>
          {canWrite &&
            (state.data.event.editable ? (
              <Link
                className={linkStyle}
                href={base + "/events/" + id + "/edit"}
              >
                Editar evento
              </Link>
            ) : (
              <p>Histórico protegido: edição indisponível.</p>
            ))}
          <h2 className="heading-md">Compromissos relacionados</h2>
          {state.data.commitments.data.length === 0 ? (
            <Empty />
          ) : (
            <CommitmentTable
              items={state.data.commitments.data}
              events={{ [id]: state.data.event }}
            />
          )}
          <Pagination
            page={state.data.commitments.meta.current_page}
            last={state.data.commitments.meta.last_page}
            total={state.data.commitments.meta.total}
            onPage={setPage}
          />
        </>
      )}
    </PageContent>
  );
}
