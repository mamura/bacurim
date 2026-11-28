"use client";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  formatDate,
  formatMoney,
  natureLabels,
} from "@shared/financial/values";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { Failure, linkStyle, Loading } from "./presentation";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function CommitmentDetailPage({ id }: { id: string }) {
  return (
    <FinancialWorkspace>
      <DetailContent id={id} />
    </FinancialWorkspace>
  );
}
function DetailContent({ id }: { id: string }) {
  const { api, base } = useWorkspace();
  const load = useCallback(async () => {
    const commitment = await api.commitments.get(id);
    const event = await api.events.get(commitment.event_public_id);
    return { commitment, event };
  }, [api, id]);
  const state = useFinancialQuery(load);
  if (state.status !== "ready")
    return (
      <PageContent title="Detalhes do compromisso">
        {state.status === "loading" ? (
          <Loading />
        ) : (
          <Failure error={state.error} retry={state.reload} />
        )}
      </PageContent>
    );
  const { commitment: c, event } = state.data;
  return (
    <PageContent
      title={
        c.nature === "receivable"
          ? "Compromisso a receber"
          : "Compromisso a pagar"
      }
      description="O valor previsto não representa uma movimentação realizada."
      actions={
        <Link
          className={linkStyle}
          href={
            base + (c.nature === "receivable" ? "/receivables" : "/payables")
          }
        >
          Voltar aos compromissos
        </Link>
      }
    >
      <dl className="grid gap-5 rounded border border-border bg-white p-5 sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Valor esperado</dt>
          <dd>{formatMoney(c.expected_amount)}</dd>
        </div>
        <div>
          <dt className="font-semibold">Saldo pendente</dt>
          <dd>{formatMoney(c.pending_amount)}</dd>
        </div>
        <div>
          <dt className="font-semibold">Vencimento</dt>
          <dd>{formatDate(c.due_date)}</dd>
        </div>
        <div>
          <dt className="font-semibold">Situação financeira</dt>
          <dd>Pendente</dd>
        </div>
        <div>
          <dt className="font-semibold">Condição temporal</dt>
          <dd>{c.temporal_status === "overdue" ? "Vencido" : "A vencer"}</dd>
        </div>
        <div>
          <dt className="font-semibold">Data de referência (UTC)</dt>
          <dd>{formatDate(c.reference_date)}</dd>
        </div>
        <div className="break-all">
          <dt className="font-semibold">Identificador do compromisso</dt>
          <dd>{c.public_id}</dd>
        </div>
        <div>
          <dt className="font-semibold">Competência do evento</dt>
          <dd>{formatDate(event.competence_date)}</dd>
        </div>
      </dl>
      <h2 className="heading-md">Evento econômico de origem</h2>
      <p>
        <Link className={linkStyle} href={base + "/events/" + event.public_id}>
          {event.description}
        </Link>{" "}
        · {natureLabels[event.nature]}
      </p>
      <p>
        Um compromisso vencido continua pendente até que haja uma realização
        registrada. Pagamentos e recebimentos serão disponibilizados na etapa de
        movimentações financeiras.
      </p>
    </PageContent>
  );
}
