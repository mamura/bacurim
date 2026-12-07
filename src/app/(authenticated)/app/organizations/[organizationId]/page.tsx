"use client";

import { useActiveOrganization } from "@shared/organizations/active-organization";
import { organizationPath } from "@shared/organizations/resolution";
import { Card, CardContent } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import { ArrowRight, Building2, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";

export default function OrganizationHome() {
  const { active } = useActiveOrganization();

  const base = active ? organizationPath(active.public_id) : null;

  return (
    <PageContent
      title="Bem-vindo ao seu espaço"
      description={
        active ? "Você está no ambiente de " + active.name + "." : undefined
      }
    >
      {active && base && (
        <div className="space-y-8">
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"
              >
                <Building2 size={28} />
              </div>

              <div className="min-w-0 space-y-1">
                <p className="body-sm text-text-secondary">Empresa ativa</p>

                <h2 className="heading-lg break-words text-text-primary">
                  {active.name}
                </h2>
              </div>
            </CardContent>
          </Card>

          <section aria-labelledby="workspace-title" className="space-y-4">
            <h2 id="workspace-title" className="heading-md text-text-primary">
              Seu espaço de trabalho
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="h-full">
                <Link
                  href={base + "/financial"}
                  className={[
                    "group flex h-full flex-col",
                    "rounded-md p-6",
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
                    className="mb-4 flex size-11 items-center justify-center rounded-md bg-primary-soft text-primary"
                  >
                    <Wallet size={24} />
                  </span>

                  <h3 className="heading-md text-text-primary">Financeiro</h3>

                  <p className="mt-2 body-sm leading-relaxed text-text-secondary">
                    Organize seus eventos econômicos e acompanhe os compromissos
                    financeiros.
                  </p>

                  <span className="mt-auto flex items-center justify-between gap-2 pt-5 font-medium text-primary">
                    Acessar financeiro
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              </Card>

              <Card className="h-full">
                <Link
                  href={base + "/access"}
                  className={[
                    "group flex h-full flex-col",
                    "rounded-md p-6",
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
                    className="mb-4 flex size-11 items-center justify-center rounded-md bg-background text-text-secondary"
                  >
                    <ShieldCheck size={24} />
                  </span>

                  <h3 className="heading-md text-text-primary">Meu acesso</h3>

                  <p className="mt-2 body-sm leading-relaxed text-text-secondary">
                    Consulte sua identidade, perfil e vínculo com a empresa.
                  </p>

                  <span className="mt-auto flex items-center justify-between gap-2 pt-5 font-medium text-primary">
                    Consultar acesso
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              </Card>
            </div>
          </section>
        </div>
      )}
    </PageContent>
  );
}
