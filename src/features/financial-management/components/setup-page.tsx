"use client";
import {
  allAccounts,
  allCategories,
  useFinancialQuery,
} from "@shared/financial/use-financial";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import { Button, buttonClassName } from "@shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import Link from "next/link";
import { useCallback } from "react";

import { QueryNotice } from "./query-notice";
import { FinancialWorkspace, useWorkspace } from "./workspace";
export function SetupPage() {
  return (
    <FinancialWorkspace>
      <Content />
    </FinancialWorkspace>
  );
}
function Content() {
  const { api, base, canWrite } = useWorkspace();
  const { active } = useActiveOrganization();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [accounts, categories, events, forecast] = await Promise.all([
        allAccounts(api, signal),
        allCategories(api, signal),
        api.events.list({ per_page: 1 }, signal),
        api.planning.get("forecast", "forecast", {}, signal),
      ]);
      return { accounts, categories, events, forecast };
    },
    [api],
  );
  const state = useFinancialQuery(load);
  const steps =
    state.status === "ready"
      ? [
          {
            title: "Contas financeiras",
            done: state.data.accounts.length > 0,
            description:
              state.data.accounts.length +
              " contas cadastradas. Cadastre os locais onde a empresa mantém recursos.",
            href: base + "/accounts",
            action: "Consultar e configurar contas",
          },
          {
            title: "Posição inicial",
            done:
              state.data.forecast.opening_sources.length > 0 &&
              state.data.forecast.opening_sources.every(
                (s) => s.opening_date !== null,
              ),
            description:
              "Confirme explicitamente o saldo e a data de abertura de cada conta. Ausência de abertura não é saldo zero.",
            href: base + "/cash",
            action: "Revisar aberturas e saldos",
          },
          {
            title: "Categorias",
            done: state.data.categories.some((c) => c.status === "active"),
            description:
              "Use categorias ativas de receitas, custos e despesas. A inicialização do catálogo exige ação explícita.",
            href: base + "/categories",
            action: "Consultar e configurar categorias",
          },
          {
            title: "Primeira entrada de dados",
            done: state.data.events.meta.total > 0,
            description:
              state.data.events.meta.total +
              " eventos econômicos existentes. Registre um lançamento ou revise uma importação antes de confirmar.",
            href: base + "/events",
            action: "Consultar lançamentos",
          },
        ]
      : [];
  return (
    <PageContent
      title="Primeiros passos"
      description={
        "Configuração financeira de " +
        (active?.name ?? "sua empresa") +
        ". O progresso é retomado a partir dos dados persistidos da organização ativa."
      }
      breadcrumbs={[
        { label: "Financeiro", href: base },
        { label: "Primeiros passos" },
      ]}
    >
      <Button
        type="button"
        onClick={state.reload}
        disabled={state.status === "loading"}
      >
        Atualizar etapas
      </Button>
      <QueryNotice state={state} reload={state.reload} />
      {state.status === "ready" && (
        <div className="space-y-5 mt-4">
          <p role="status">
            {steps.filter((s) => s.done).length} de {steps.length} etapas com
            dados existentes.
          </p>
          {!canWrite && (
            <p>
              Seu papel permite consulta. A configuração e as confirmações
              financeiras exigem permissão de escrita nesta empresa.
            </p>
          )}
          {steps.map((step, i) => (
            <Card key={step.title}>
              <CardHeader>
                <CardTitle>
                  {i + 1}. {step.title} —{" "}
                  {step.done ? "Dados existentes" : "Pendente"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p>{step.description}</p>
                <Link className="underline" href={step.href}>
                  {step.action}
                </Link>
              </CardContent>
            </Card>
          ))}
          {canWrite && (
            <div className="flex flex-wrap gap-3">
              <Link
                className={buttonClassName({})}
                href={base + "/events/new?nature=income"}
              >
                Registrar primeiro lançamento
              </Link>
              <Link
                className={buttonClassName({ variant: "outline" })}
                href={base + "/imports"}
              >
                Importar e revisar dados
              </Link>
            </div>
          )}
          <Link className="underline" href={base}>
            Continuar no financeiro
          </Link>
        </div>
      )}
    </PageContent>
  );
}
