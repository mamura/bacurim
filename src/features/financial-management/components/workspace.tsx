"use client";
import { useAccess } from "@shared/access/use-access";
import { useFinancialServices } from "@shared/financial/use-financial";
import type { FinancialServices } from "@shared/financial/services";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import { organizationPath } from "@shared/organizations/resolution";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
const Context = createContext<{
  api: FinancialServices;
  base: string;
  canWrite: boolean;
} | null>(null);
export function FinancialWorkspace({ children }: { children: ReactNode }) {
  const { active, revision } = useActiveOrganization();
  const api = useFinancialServices();
  const access = useAccess();
  if (!active || !api || !access.allows("financial.read")) return null;
  return (
    <Context.Provider
      key={active.public_id + ":" + revision}
      value={{
        api,
        base: organizationPath(active.public_id) + "/financial",
        canWrite: access.allows("financial.write"),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Financial workspace required");
  return value;
}
