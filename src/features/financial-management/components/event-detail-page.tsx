"use client";

import { EconomicValue } from "@shared/financial/components/economic-value";
import { useFinancialQuery } from "@shared/financial/use-financial";
import { formatDate, natureLabels } from "@shared/financial/values";
import { Alert } from "@shared/ui/alert";
import { Button, buttonClassName } from "@shared/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CollapsibleCard,
} from "@shared/ui/card";
import { EmptyState } from "@shared/ui/empty-state";
import { ErrorState } from "@shared/ui/error-state";
import { PageContent } from "@shared/ui/page-content";
import { Pagination } from "@shared/ui/pagination";
import { Skeleton } from "@shared/ui/skeleton";
import {
  ArrowLeft,
  CalendarClock,
  ClipboardList,
  Info,
  Pencil,
  RefreshCw,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { CommitmentTable } from "./commitment-table";
import { InstallmentConfigurator } from "./installment-configurator";
import { LifecycleAction } from "./lifecycle-action";
import { LifecycleHistory } from "./lifecycle-history";
import { ReportReturn } from "./report-return";
import { FinancialWorkspace, useWorkspace } from "./workspace";

interface EventDetailPageProps {
  id: string;
}

export function EventDetailPage({ id }: EventDetailPageProps) {
  return (
    <FinancialWorkspace>
      <DetailContent id={id} />
    </FinancialWorkspace>
  );
}

function DetailContent({ id }: EventDetailPageProps) {
  const { api, base, canWrite } = useWorkspace();

  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    const [event, commitments] = await Promise.all([
      api.events.get(id),
      api.commitments.forEvent(id, { page }),
    ]);

    return {
      event,
      commitments,
    };
  }, [api, id, page]);

  const state = useFinancialQuery(load);

  const event = state.status === "ready" ? state.data.event : undefined;

  return (
    <PageContent
      title="Detalhes do evento"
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
        },
      ]}
      description="O evento reconhece o fato econômico uma única vez, independentemente da quantidade de compromissos."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={base + "/events"}
            className={buttonClassName({
              variant: "outline",
              color: "neutral",
              className: "hover:bg-background hover:border-text-secondary",
            })}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar aos eventos
          </Link>

          {canWrite && event?.editable && (
            <Link
              href={base + "/events/" + id + "/edit"}
              className={buttonClassName({
                className: "hover:bg-primary-hover active:bg-primary-active",
              })}
            >
              <Pencil size={16} aria-hidden="true" />
              Editar evento
            </Link>
          )}
        </div>
      }
    >
      {state.status === "loading" ? (
        <div role="status" aria-busy="true" className="space-y-4">
          <span className="sr-only">
            Carregando detalhes do evento econômico...
          </span>

          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-44" />
            </CardHeader>

            <CardContent className="space-y-6">
              <Skeleton className="h-6 w-3/4" />

              <div className="grid gap-6 sm:grid-cols-2">
                {Array.from({ length: 2 }, (_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-4 w-28" />

                    <Skeleton className="h-8 w-40 max-w-full" />
                  </div>
                ))}
              </div>

              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-36" />
            </CardHeader>

            <CardContent>
              <div className="grid gap-6 sm:grid-cols-2">
                {Array.from({ length: 2 }, (_, index) => (
                  <div key={index} className="space-y-2">
                    <Skeleton className="h-4 w-32" />

                    <Skeleton className="h-5 w-40 max-w-full" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-56 max-w-full" />
            </CardHeader>

            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Skeleton className="h-5 w-48" />
            </CardContent>
          </Card>
        </div>
      ) : state.status === "error" ? (
        <Card>
          <CardContent className="p-0">
            <ErrorState
              title="Não foi possível carregar o evento"
              description="Ocorreu uma falha ao consultar os dados do evento econômico e seus compromissos relacionados."
              headingLevel={2}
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
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <ReportReturn />
          <InstallmentConfigurator
            key={state.data.event.version}
            event={state.data.event}
          />
          {state.data.event.status === "cancelled" ? (
            <Alert variant="info">
              Evento cancelado. O histórico e os compromissos permanecem
              consultáveis.
            </Alert>
          ) : (
            <LifecycleAction
              label="Cancelar evento"
              description="O evento e seus compromissos ativos serão cancelados em conjunto. Realizações válidas precisam ser estornadas explicitamente antes desta operação; nada será apagado."
              path={
                "economic-events/" +
                encodeURIComponent(state.data.event.public_id) +
                "/cancellation"
              }
              fixed={{ version: state.data.event.version }}
              fields={[{ name: "reason", label: "Motivo do cancelamento" }]}
              onDone={state.reload}
            />
          )}
          <LifecycleHistory
            key={state.data.event.version}
            kind="economic-events"
            id={state.data.event.public_id}
          />
          {/* Resumo econômico */}

          <Card>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <ClipboardList
                    size={18}
                    aria-hidden="true"
                    className="text-primary"
                  />
                  Resumo econômico
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              <h3 className="heading-lg break-words text-text-primary">
                {state.data.event.description}
              </h3>

              <dl className="grid gap-6 sm:grid-cols-2">
                <div className="min-w-0 space-y-2">
                  <dt className="body-sm font-medium text-text-secondary">
                    Valor econômico
                  </dt>

                  <dd className="heading-xl break-words font-semibold tabular-nums">
                    <EconomicValue
                      amount={state.data.event.amount}
                      nature={state.data.event.nature}
                    />
                  </dd>
                </div>

                <div className="space-y-2">
                  <dt className="body-sm font-medium text-text-secondary">
                    Competência
                  </dt>

                  <dd className="heading-xl font-semibold tabular-nums text-text-primary">
                    {formatDate(state.data.event.competence_date)}
                  </dd>
                </div>
              </dl>

              <p className="body-sm text-text-secondary">
                Valor reconhecido por competência. Não representa caixa
                realizado.
              </p>
            </CardContent>
          </Card>

          {/* Classificação */}

          <Card>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <Tags size={18} aria-hidden="true" className="text-primary" />
                  Classificação
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <dt className="body-sm text-text-secondary">
                    Natureza econômica
                  </dt>

                  <dd className="font-medium text-text-primary">
                    {natureLabels[state.data.event.nature]}
                  </dd>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <dt className="body-sm text-text-secondary">Categoria</dt>

                  <dd className="break-words font-medium text-text-primary">
                    {state.data.event.category.name}
                  </dd>

                  {state.data.event.category.status === "inactive" && (
                    <dd className="body-sm text-text-secondary">
                      Categoria inativa. Histórico preservado.
                    </dd>
                  )}
                </div>
              </dl>
            </CardContent>
          </Card>

          {canWrite && !state.data.event.editable && (
            <Alert variant="warning" title="Histórico protegido">
              Este evento possui histórico protegido e não pode ser editado
              diretamente.
            </Alert>
          )}

          {/* Compromissos relacionados */}

          <Card>
            <CardHeader>
              <CardTitle>
                <span className="flex items-center gap-2">
                  <CalendarClock
                    size={18}
                    aria-hidden="true"
                    className="text-primary"
                  />
                  Compromissos relacionados
                </span>
              </CardTitle>

              <span className="body-sm text-text-secondary">
                {state.data.commitments.meta.total}{" "}
                {state.data.commitments.meta.total === 1
                  ? "registro"
                  : "registros"}
              </span>
            </CardHeader>

            <CardContent className="p-0">
              {state.data.commitments.data.length === 0 ? (
                state.data.commitments.meta.total > 0 ? (
                  <EmptyState
                    title="Nenhum compromisso nesta página"
                    description="Retorne à primeira página para consultar os compromissos relacionados."
                    icon={<CalendarClock size={24} />}
                  >
                    <Button
                      type="button"
                      variant="outline"
                      color="neutral"
                      onClick={() => setPage(1)}
                    >
                      Primeira página
                    </Button>
                  </EmptyState>
                ) : (
                  <EmptyState
                    title="Nenhum compromisso relacionado"
                    description="Não existem compromissos financeiros disponíveis para este evento econômico."
                    icon={<CalendarClock size={24} />}
                  />
                )
              ) : (
                <CommitmentTable
                  items={state.data.commitments.data}
                  events={{
                    [state.data.event.public_id]: state.data.event,
                  }}
                />
              )}
            </CardContent>

            {state.data.commitments.meta.total > 0 && (
              <CardFooter>
                <Pagination
                  page={state.data.commitments.meta.current_page}
                  last={state.data.commitments.meta.last_page}
                  total={state.data.commitments.meta.total}
                  onPage={setPage}
                />
              </CardFooter>
            )}
          </Card>

          {/* Informações do registro */}

          <CollapsibleCard
            title="Informações do registro"
            icon={<Info size={16} />}
            defaultExpanded={false}
          >
            <CardContent>
              <dl className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <dt className="body-sm text-text-secondary">Origem</dt>

                  <dd className="font-medium text-text-primary">
                    {state.data.event.origin === "manual"
                      ? "Registro manual"
                      : state.data.event.origin === "import"
                        ? "Importação"
                        : "Recorrência"}
                  </dd>
                </div>

                <div className="space-y-1.5">
                  <dt className="body-sm text-text-secondary">
                    Criado em (UTC)
                  </dt>

                  <dd className="break-all text-text-primary">
                    {state.data.event.created_at}
                  </dd>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <dt className="body-sm text-text-secondary">
                    Identificador do evento
                  </dt>

                  <dd className="break-all font-mono text-sm text-text-secondary">
                    {state.data.event.public_id}
                  </dd>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <dt className="body-sm text-text-secondary">
                    Registrado por
                  </dt>

                  <dd className="break-all font-mono text-sm text-text-secondary">
                    {state.data.event.created_by}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </CollapsibleCard>
        </div>
      )}
    </PageContent>
  );
}
