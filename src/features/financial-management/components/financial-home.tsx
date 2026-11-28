"use client";
import { useAccess } from "@shared/access/use-access";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import { organizationPath } from "@shared/organizations/resolution";
import { PageContent } from "@shared/ui/page-content";
import { Card, CardContent } from "bacurim-ui";
import Link from "next/link";

import { linkStyle } from "./presentation";
export const financialLinks = [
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
export function FinancialHome() {
  const { active } = useActiveOrganization();
  const access = useAccess();
  if (!active) return null;
  const base = organizationPath(active.public_id) + "/financial";
  return (
    <PageContent
      title="Financeiro"
      description="Organize receitas, custos e despesas por competência. Acompanhe os compromissos sem confundir previsões com movimentações de caixa."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {financialLinks
          .filter(
            (item) =>
              !item.path.startsWith("events/new") ||
              access.allows("financial.write"),
          )
          .map((item) => (
            <Card key={item.path}>
              <CardContent className="space-y-3 p-6">
                <h2 className="heading-md">
                  <Link href={base + "/" + item.path} className={linkStyle}>
                    {item.title}
                  </Link>
                </h2>
                <p>{item.description}</p>
              </CardContent>
            </Card>
          ))}
      </div>
    </PageContent>
  );
}
