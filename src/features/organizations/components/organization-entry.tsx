"use client";

import { useSession } from "@shared/auth/session-provider";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import {
  organizationPath,
  resolveOrganization,
} from "@shared/organizations/resolution";
import { Button } from "@shared/ui/button";
import { EmptyState } from "@shared/ui/empty-state";
import { ErrorState } from "@shared/ui/error-state";
import { PageErrorState } from "@shared/ui/page-error-state";
import { PageLoading } from "@shared/ui/page-loading";
import { Building2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { OrganizationPicker } from "./organization-picker";

export function OrganizationEntry() {
  const { user, store, status } = useSession();

  const state = useActiveOrganization();
  const router = useRouter();

  const resolution =
    state.status === "ready" && user
      ? resolveOrganization(state.organizations, user.profile)
      : null;

  const directId =
    resolution?.kind === "direct"
      ? resolution.organization.public_id
      : undefined;

  useEffect(() => {
    if (directId) {
      router.replace(organizationPath(directId));
    }
  }, [directId, router]);

  if (state.status === "error") {
    return <PageErrorState onRetry={() => void state.store.refresh()} />;
  }

  if (!resolution || directId) {
    return <PageLoading />;
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-8 p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-heading text-xl font-semibold">bacurim.</p>

        <Button
          type="button"
          variant="outline"
          disabled={status !== "authenticated"}
          onClick={() => void store.logout()}
        >
          Sair
        </Button>
      </div>

      {resolution.kind === "empty" ? (
        <EmptyState
          headingLevel={1}
          title="Nenhuma empresa disponível"
          description="Sua conta está ativa, mas não possui vínculo com uma empresa disponível. Solicite acesso ao responsável pela empresa."
          icon={<Building2 size={24} />}
          className="py-16"
        >
          <Button
            type="button"
            startIcon={<RefreshCw size={16} />}
            onClick={() => void state.store.refresh()}
          >
            Verificar novamente
          </Button>
        </EmptyState>
      ) : resolution.kind === "inconsistent" ? (
        <ErrorState
          headingLevel={1}
          title="Não foi possível resolver seu acesso"
          description="Os vínculos retornados precisam ser conferidos. Contate o suporte."
          className="py-16"
        >
          <Button
            type="button"
            startIcon={<RefreshCw size={16} />}
            onClick={() => void state.store.refresh()}
          >
            Verificar novamente
          </Button>
        </ErrorState>
      ) : (
        <>
          <header>
            <h1 className="heading-lg">Escolha uma empresa</h1>

            <p className="body-md mt-3 text-text-primary">
              Olá, {user?.name}. Selecione o ambiente em que deseja trabalhar.
            </p>
          </header>

          <OrganizationPicker
            organizations={state.organizations}
            onSelect={(id) => {
              if (
                state.organizations.some(
                  (organization) => organization.public_id === id,
                )
              ) {
                void state.switchOrganization(id);
              }
            }}
          />
        </>
      )}
    </main>
  );
}
