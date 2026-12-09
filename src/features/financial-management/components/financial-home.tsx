"use client";

import { useAccess } from "@shared/access/use-access";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import { organizationPath } from "@shared/organizations/resolution";
import { buttonClassName } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  HandCoins,
  type LucideIcon,
  Tags,
  Wallet,
} from "lucide-react";
import Link from "next/link";

export const financialLinks = [
  {
    path: "setup",
    title: "Primeiros passos",
    description: "Retome a configuração financeira desta empresa.",
  },
  {
    path: "reports/result",
    title: "Resultado por competência",
    description: "Consulte resultado e composição por período.",
  },
  {
    path: "reports/cash",
    title: "Fluxo realizado",
    description: "Acompanhe movimentos efetivos e posição por conta.",
  },
  {
    path: "forecast",
    title: "Projeção financeira",
    description: "Consulte os 12 meses previstos e suas origens.",
  },
  {
    path: "recurrences",
    title: "Recorrências",
    description: "Configure e revise regras e ocorrências.",
  },
  {
    path: "imports",
    title: "Importação assistida",
    description: "Envie, mapeie e revise dados antes de confirmar.",
  },

  {
    path: "cash",
    title: "Caixa e transferências",
    description: "Consulte saldos confirmados e transfira entre contas.",
  },
  {
    path: "movements",
    title: "Movimentações",
    description: "Rastreie pagamentos, recebimentos e correções.",
  },
  {
    path: "events",
    title: "Eventos econômicos",
    description: "Consulte receitas, custos e despesas por competência.",
  },
  {
    path: "events/new?nature=income",
    title: "Registrar receita",
    description: "Reconheça a receita e seu compromisso inicial a receber.",
  },
  {
    path: "events/new?nature=cost",
    title: "Registrar custo",
    description: "Registre custos e o vencimento do compromisso a pagar.",
  },
  {
    path: "events/new?nature=expense",
    title: "Registrar despesa",
    description:
      "Registre despesas mantendo competência e vencimento independentes.",
  },
  {
    path: "receivables",
    title: "Contas a receber",
    description:
      "Consulte direitos financeiros, vencimentos e saldos pendentes.",
  },
  {
    path: "payables",
    title: "Contas a pagar",
    description: "Consulte obrigações e identifique sua origem econômica.",
  },
  {
    path: "categories",
    title: "Categorias financeiras",
    description:
      "Organize sua classificação de receitas, custos e despesas preservando o histórico.",
  },
  {
    path: "accounts",
    title: "Contas financeiras",
    description:
      "Cadastre bancos, contas digitais e caixas. Consulte contas ativas e inativas.",
  },
];

type FinancialLink = (typeof financialLinks)[number];

interface FinancialLinkAppearance {
  icon: LucideIcon;
  iconClassName: string;
}

const linkAppearance: Record<string, FinancialLinkAppearance> = {
  setup: { icon: ClipboardList, iconClassName: "bg-primary-soft text-primary" },
  "reports/result": {
    icon: HandCoins,
    iconClassName: "bg-primary-soft text-primary",
  },
  "reports/cash": {
    icon: Wallet,
    iconClassName: "bg-primary-soft text-primary",
  },
  forecast: {
    icon: CalendarClock,
    iconClassName: "bg-primary-soft text-primary",
  },
  recurrences: {
    icon: CalendarClock,
    iconClassName: "bg-primary-soft text-primary",
  },
  imports: {
    icon: ClipboardList,
    iconClassName: "bg-primary-soft text-primary",
  },

  cash: { icon: HandCoins, iconClassName: "bg-primary-soft text-primary" },
  movements: {
    icon: ClipboardList,
    iconClassName: "bg-primary-soft text-primary",
  },
  events: {
    icon: ClipboardList,
    iconClassName: "bg-primary-soft text-primary",
  },

  "events/new?nature=income": {
    icon: ArrowUpRight,
    iconClassName: "bg-success-soft text-success",
  },

  "events/new?nature=cost": {
    icon: ArrowDownRight,
    iconClassName: "bg-warning-soft text-warning",
  },

  "events/new?nature=expense": {
    icon: ArrowDownRight,
    iconClassName: "bg-error-soft text-error",
  },

  receivables: {
    icon: HandCoins,
    iconClassName: "bg-primary-soft text-primary",
  },

  payables: {
    icon: CalendarClock,
    iconClassName: "bg-primary-soft text-primary",
  },

  categories: {
    icon: Tags,
    iconClassName: "bg-background text-text-secondary",
  },

  accounts: {
    icon: Wallet,
    iconClassName: "bg-background text-text-secondary",
  },
};

const registrationLinks = financialLinks.filter((item) =>
  item.path.startsWith("events/new"),
);

const monitoringLinks = financialLinks.filter((item) =>
  [
    "events",
    "receivables",
    "payables",
    "cash",
    "movements",
    "reports/result",
    "reports/cash",
    "forecast",
  ].includes(item.path),
);

const configurationLinks = financialLinks.filter((item) =>
  ["setup", "categories", "accounts", "recurrences"].includes(item.path),
);

export function FinancialHome() {
  const { active } = useActiveOrganization();

  const access = useAccess();

  if (!active) {
    return null;
  }

  const base = organizationPath(active.public_id) + "/financial";

  const canWrite = access.allows("financial.write");

  return (
    <PageContent
      title="Financeiro"
      description="Organize receitas, custos e despesas por competência. Acompanhe os compromissos sem confundir previsões com movimentações de caixa."
    >
      <div className="space-y-8">
        <div className="flex flex-wrap gap-3">
          <Link
            href={base + "/setup"}
            className={buttonClassName({ variant: "outline" })}
          >
            Retomar primeiros passos
          </Link>
          {canWrite && (
            <Link
              href={base + "/imports"}
              className={buttonClassName({ variant: "outline" })}
            >
              Importar e revisar dados
            </Link>
          )}
        </div>
        {/* Registro econômico */}

        {canWrite && (
          <section
            aria-labelledby="financial-registration-title"
            className="space-y-4"
          >
            <div className="space-y-1">
              <h2
                id="financial-registration-title"
                className="heading-md text-text-primary"
              >
                Registrar evento econômico
              </h2>

              <p className="body-sm text-text-secondary">
                Reconheça os fatos econômicos da empresa.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {registrationLinks.map((item) => (
                <RegistrationCard key={item.path} item={item} base={base} />
              ))}
            </div>
          </section>
        )}

        {/* Acompanhamento financeiro */}

        <section
          aria-labelledby="financial-monitoring-title"
          className="space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="financial-monitoring-title"
              className="heading-md text-text-primary"
            >
              Acompanhamento financeiro
            </h2>

            <p className="body-sm text-text-secondary">
              Consulte os registros econômicos e os compromissos da empresa.
            </p>
          </div>

          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {monitoringLinks.map((item) => (
                  <li key={item.path}>
                    <FinancialNavigationLink item={item} base={base} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* Configurações financeiras */}

        <section
          aria-labelledby="financial-configuration-title"
          className="space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="financial-configuration-title"
              className="heading-md text-text-primary"
            >
              Configurações financeiras
            </h2>

            <p className="body-sm text-text-secondary">
              Organize a estrutura financeira da empresa.
            </p>
          </div>

          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {configurationLinks.map((item) => (
                  <li key={item.path}>
                    <FinancialNavigationLink item={item} base={base} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      </div>
    </PageContent>
  );
}

function RegistrationCard({
  item,
  base,
}: {
  item: FinancialLink;
  base: string;
}) {
  const appearance = linkAppearance[item.path];

  const Icon = appearance.icon;

  return (
    <Card className="h-full">
      <Link
        href={base + "/" + item.path}
        className={[
          "group flex h-full flex-col",
          "rounded-md p-5",
          "no-underline",
          "motion-safe:transition-colors",
          "hover:bg-background",
          "focus-visible:outline-2",
          "focus-visible:-outline-offset-2",
          "focus-visible:outline-primary",
        ].join(" ")}
      >
        <div
          aria-hidden="true"
          className={[
            "mb-4 flex size-11 shrink-0",
            "items-center justify-center",
            "rounded-md",
            appearance.iconClassName,
          ].join(" ")}
        >
          <Icon size={24} />
        </div>

        <h3 className="heading-md text-text-primary">{item.title}</h3>

        <p className="mt-2 body-sm leading-relaxed text-text-secondary">
          {item.description}
        </p>

        <span className="mt-auto flex items-center justify-between gap-2 pt-5 font-medium text-primary">
          Registrar
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </span>
      </Link>
    </Card>
  );
}

function FinancialNavigationLink({
  item,
  base,
}: {
  item: FinancialLink;
  base: string;
}) {
  const appearance = linkAppearance[item.path];

  const Icon = appearance.icon;

  return (
    <Link
      href={base + "/" + item.path}
      className={[
        "group flex min-w-0 items-center gap-4",
        "rounded-sm p-5",
        "no-underline",
        "motion-safe:transition-colors",
        "hover:bg-background",
        "focus-visible:outline-2",
        "focus-visible:-outline-offset-2",
        "focus-visible:outline-primary",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "flex size-11 shrink-0",
          "items-center justify-center",
          "rounded-md",
          appearance.iconClassName,
        ].join(" ")}
      >
        <Icon size={22} />
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="font-medium text-text-primary group-hover:text-primary">
          {item.title}
        </h3>

        <p className="body-sm text-text-secondary">{item.description}</p>
      </div>

      <ChevronRight
        size={18}
        aria-hidden="true"
        className="shrink-0 text-text-secondary group-hover:text-primary"
      />
    </Link>
  );
}
