"use client";

import { roleLabels } from "@shared/access/contracts";
import { useSession } from "@shared/auth/session-provider";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import { organizationPath } from "@shared/organizations/resolution";
import { Alert } from "@shared/ui/alert";
import { Badge } from "@shared/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { PageContent } from "@shared/ui/page-content";
import { Building2, UserRound } from "lucide-react";

export default function MyAccessPage() {
  const { user } = useSession();

  const { active } = useActiveOrganization();

  const isConsultant = user?.profile === "consultant";

  const profileLabel = !user
    ? "Indisponível"
    : isConsultant
      ? "Consultor"
      : "Padrão";

  return (
    <PageContent
      title="Meu acesso"
      breadcrumbs={[
        {
          label: "Início",
          href: active ? organizationPath(active.public_id) : undefined,
        },
        {
          label: "Meu acesso",
        },
      ]}
      description="Confira sua identidade e seu vínculo com esta empresa."
    >
      <div className="space-y-4">
        {/* Identidade */}

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <UserRound
                  size={18}
                  aria-hidden="true"
                  className="text-primary"
                />
                Minha identidade
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <dt className="body-sm text-text-secondary">Nome</dt>

                <dd className="break-words font-medium text-text-primary">
                  {user?.name ?? "Indisponível"}
                </dd>
              </div>

              <div className="min-w-0 space-y-1.5">
                <dt className="body-sm text-text-secondary">E-mail</dt>

                <dd className="break-all font-medium text-text-primary">
                  {user?.email ?? "Indisponível"}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">
                  Perfil na plataforma
                </dt>

                <dd>
                  <Badge color={isConsultant ? "info" : "neutral"}>
                    {profileLabel}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Vínculo organizacional */}

        <Card>
          <CardHeader>
            <CardTitle>
              <span className="flex items-center gap-2">
                <Building2
                  size={18}
                  aria-hidden="true"
                  className="text-primary"
                />
                Vínculo com a empresa
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-6 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <dt className="body-sm text-text-secondary">Empresa</dt>

                <dd className="break-words font-medium text-text-primary">
                  {active?.name ?? "Indisponível"}
                </dd>
              </div>

              <div className="space-y-1.5">
                <dt className="body-sm text-text-secondary">
                  Papel na empresa
                </dt>

                <dd>
                  <Badge color={active ? "primary" : "neutral"}>
                    {active ? roleLabels[active.role] : "Indisponível"}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Alert variant="info">
          Seu papel é específico desta empresa. O perfil de consultor permite
          atuar em múltiplas empresas, sem conceder permissões adicionais em
          nenhuma delas.
        </Alert>
      </div>
    </PageContent>
  );
}
