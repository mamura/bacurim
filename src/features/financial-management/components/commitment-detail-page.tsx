"use client";

import { financialError } from "@shared/financial/errors";
import { useFinancialQuery } from "@shared/financial/use-financial";
import {
  commitmentStatusLabels,
  formatDate,
  formatMoney,
  natureLabels,
} from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button, buttonClassName } from "@shared/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@shared/ui/card";
import { ErrorState } from "@shared/ui/error-state";
import { PageContent } from "@shared/ui/page-content";
import { Skeleton } from "@shared/ui/skeleton";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CircleAlert,
  ClipboardList,
  Clock,
  RefreshCw,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";

import { CommitmentCorrections } from "./commitment-corrections";
import { LifecycleHistory } from "./lifecycle-history";
import { RealizationAction } from "./realization-action";
import { ReportReturn } from "./report-return";
import { FinancialWorkspace, useWorkspace } from "./workspace";

interface CommitmentDetailPageProps {
  id: string;
}

export function CommitmentDetailPage({ id }: CommitmentDetailPageProps) {
  return (
    <FinancialWorkspace>
      <DetailContent id={id} />
    </FinancialWorkspace>
  );
}

function DetailContent({ id }: CommitmentDetailPageProps) {
  const { api, base } = useWorkspace();

  const load = useCallback(async () => {
    const commitment = await api.commitments.get(id);

    const event = await api.events.get(commitment.event_public_id);

    return {
      commitment,
      event,
    };
  }, [api, id]);

  const state = useFinancialQuery(load);

  if (state.status !== "ready") {
    return (
      <PageContent
        title="Detalhes do compromisso"
        breadcrumbs={[
          {
            label: "Financeiro",
            href: base,
          },
          {
            label: "Detalhes do compromisso",
          },
        ]}
      >
        {state.status === "loading" ? (
          <div role="status" aria-busy="true" className="space-y-4">
            <span className="sr-only">
              Carregando detalhes do compromisso...
            </span>

            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
              </CardHeader>

              <CardContent>
                <div className="grid gap-6 sm:grid-cols-2">
                  {Array.from({ length: 2 }, (_, index) => (
                    <div key={index} className="space-y-3">
                      <Skeleton className="h-4 w-28" />

                      <Skeleton className="h-8 w-40" />

                      <Skeleton className="h-4 w-48 max-w-full" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-48" />
              </CardHeader>

              <CardContent>
                <div className="grid gap-6 sm:grid-cols-2">
                  {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="space-y-2">
                      <Skeleton className="h-4 w-32" />

                      <Skeleton className="h-5 w-24" />
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-2">
                  <Skeleton className="h-4 w-48" />

                  <Skeleton className="h-5 w-72 max-w-full" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-56 max-w-full" />
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  <ReportReturn />
                  <Skeleton className="h-5 w-3/4" />

                  <Skeleton className="h-4 w-1/3" />

                  <Skeleton className="h-4 w-1/4" />
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <ErrorState
                title="Não foi possível carregar o compromisso"
                description={financialError(state.error)}
                headingLevel={2}
              >
                <Link
                  href={base}
                  className={buttonClassName({
                    variant: "outline",
                    color: "neutral",
                    className:
                      "hover:bg-background hover:border-text-secondary",
                  })}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Voltar ao financeiro
                </Link>

                <Button
                  type="button"
                  startIcon={<RefreshCw size={16} />}
                  onClick={state.reload}
                >
                  Tentar novamente
                </Button>
              </ErrorState>
            </CardContent>
          </Card>
        )}
      </PageContent>
    );
  }

  const { commitment, event } = state.data;

  const isReceivable = commitment.nature === "receivable";

  const isOverdue = commitment.temporal_status === "overdue";

  const TemporalIcon = isOverdue ? CircleAlert : Clock;

  const title = isReceivable ? "Compromisso a receber" : "Compromisso a pagar";

  const listTitle = isReceivable ? "Contas a receber" : "Contas a pagar";

  const listHref = base + (isReceivable ? "/receivables" : "/payables");

  const eventHref = base + "/events/" + event.public_id;

  return (
    <PageContent
      title={title}
      breadcrumbs={[
        {
          label: "Financeiro",
          href: base,
        },
        {
          label: listTitle,
          href: listHref,
        },
        {
          label: "Detalhes do compromisso",
        },
      ]}
      description="O valor previsto não representa uma movimentação realizada."
      actions={
        <Link
          href={listHref}
          className={buttonClassName({
            variant: "outline",
            color: "neutral",
            className: "hover:bg-background hover:border-text-secondary",
          })}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Voltar aos compromissos
        </Link>
      }
    >
      <div className="space-y-4">
        <RealizationAction commitment={commitment} onDone={state.reload} />
        <CommitmentCorrections commitment={commitment} onDone={state.reload} />
        <LifecycleHistory
          key={commitment.version}
          kind="financial-commitments"
          id={commitment.public_id}
        />
        {/* Resumo financeiro */}

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <Wallet size={18} aria-hidden="true" className="text-primary" />
                Resumo financeiro
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <dl className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="min-w-0 space-y-2 pb-5 sm:pb-0 sm:pr-6">
                <dt className="body-sm font-medium text-text-secondary">
                  Valor esperado
                </dt>

                <dd className="heading-xl break-words font-semibold tabular-nums text-text-primary">
                  {formatMoney(commitment.expected_amount)}
                </dd>

                <dd className="body-sm text-text-secondary">
                  Valor original do compromisso.
                </dd>
              </div>

              <div className="min-w-0 space-y-2 pt-5 sm:pl-6 sm:pt-0">
                <dt className="body-sm font-medium text-text-secondary">
                  Saldo pendente
                </dt>

                <dd className="heading-xl break-words font-semibold tabular-nums text-text-primary">
                  {formatMoney(commitment.pending_amount)}
                </dd>

                <dd className="body-sm text-text-secondary">
                  Valor ainda não realizado.
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Dados do compromisso */}

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <CalendarClock
                  size={18}
                  aria-hidden="true"
                  className="text-primary"
                />
                Dados do compromisso
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">Vencimento</dt>

                <dd className="font-medium tabular-nums text-text-primary">
                  {formatDate(commitment.due_date)}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">
                  Situação financeira
                </dt>

                <dd className="inline-flex items-center gap-2 font-medium text-text-primary">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full bg-warning"
                  />
                  {commitmentStatusLabels[commitment.status]}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">
                  Condição temporal
                </dt>

                <dd
                  className={
                    isOverdue
                      ? "inline-flex items-center gap-2 font-medium text-error"
                      : "inline-flex items-center gap-2 font-medium text-text-secondary"
                  }
                >
                  <TemporalIcon size={16} aria-hidden="true" />

                  {commitment.temporal_status === null
                    ? "Sem pendência ativa"
                    : isOverdue
                      ? "Vencido"
                      : "A vencer"}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">
                  Data de referência empresarial
                </dt>

                <dd className="font-medium tabular-nums text-text-primary">
                  {formatDate(commitment.reference_date)}
                </dd>
              </div>

              <div className="space-y-1.5 border-t border-border pt-5 sm:col-span-2">
                <dt className="body-sm text-text-secondary">
                  Identificador do compromisso
                </dt>

                <dd className="break-all font-mono text-sm text-text-secondary">
                  {commitment.public_id}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Evento econômico de origem */}

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <ClipboardList
                  size={18}
                  aria-hidden="true"
                  className="text-primary"
                />
                Evento econômico de origem
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5 sm:col-span-2">
                <dt className="body-sm text-text-secondary">Descrição</dt>

                <dd className="break-words font-medium text-text-primary">
                  {event.description}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">
                  Natureza econômica
                </dt>

                <dd className="font-medium text-text-primary">
                  {natureLabels[event.nature]}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">Competência</dt>

                <dd className="font-medium tabular-nums text-text-primary">
                  {formatDate(event.competence_date)}
                </dd>
              </div>
            </dl>
          </CardContent>

          <CardFooter className="justify-end">
            <Link
              href={eventHref}
              className={buttonClassName({
                variant: "ghost",
                color: "primary",
                className: "hover:bg-primary-soft",
              })}
            >
              Consultar evento econômico
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </CardFooter>
        </Card>

        <Alert variant="info">
          Valor válido: {formatMoney(commitment.valid_amount)}. Realizado:{" "}
          {formatMoney(commitment.realized_amount)}. Competência, vencimento e
          data efetiva são independentes.
        </Alert>
      </div>
    </PageContent>
  );
}
