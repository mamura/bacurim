import type { PresentationPermission } from "@shared/access/contracts";
import { canPresent } from "@shared/access/contracts";
import type { AuthorizedOrganization } from "@shared/organizations/contracts";
import { organizationPath } from "@shared/organizations/resolution";

export type NavigationIcon = "home" | "wallet" | "shield-check";

export type NavigationMatch = "exact" | "prefix";

interface NavigationItemBase {
  id: string;
  label: string;
  icon?: NavigationIcon;
  permission: PresentationPermission;
}

export interface NavigationLink extends NavigationItemBase {
  type: "link";
  suffix: string;
  match: NavigationMatch;
}

export interface NavigationGroup extends NavigationItemBase {
  type: "group";
  children: readonly ApplicationNavigationItem[];
}

export type ApplicationNavigationItem = NavigationLink | NavigationGroup;

export interface ResolvedNavigationLink extends NavigationLink {
  href: string;
}

export interface ResolvedNavigationGroup extends Omit<
  NavigationGroup,
  "children"
> {
  children: readonly ResolvedNavigationItem[];
}

export type ResolvedNavigationItem =
  ResolvedNavigationLink | ResolvedNavigationGroup;

export const applicationNavigation: readonly ApplicationNavigationItem[] = [
  {
    id: "home",
    type: "link",
    label: "Início",
    icon: "home",
    suffix: "",
    match: "exact",
    permission: "financial.read",
  },
  {
    id: "financial",
    type: "group",
    label: "Financeiro",
    icon: "wallet",
    permission: "financial.read",
    children: [
      {
        id: "financial-overview",
        type: "link",
        label: "Visão geral",
        suffix: "/financial",
        match: "exact",
        permission: "financial.read",
      },
      {
        id: "financial-events",
        type: "link",
        label: "Eventos econômicos",
        suffix: "/financial/events",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-receivables",
        type: "link",
        label: "Contas a receber",
        suffix: "/financial/receivables",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-payables",
        type: "link",
        label: "Contas a pagar",
        suffix: "/financial/payables",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-categories",
        type: "link",
        label: "Categorias financeiras",
        suffix: "/financial/categories",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-setup",
        type: "link",
        label: "Primeiros passos",
        suffix: "/financial/setup",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-forecast",
        type: "link",
        label: "Projeção",
        suffix: "/financial/forecast",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-cash-report",
        type: "link",
        label: "Fluxo realizado",
        suffix: "/financial/reports/cash",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-result",
        type: "link",
        label: "Resultado",
        suffix: "/financial/reports/result",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-imports",
        type: "link",
        label: "Importação",
        suffix: "/financial/imports",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-recurrences",
        type: "link",
        label: "Recorrências",
        suffix: "/financial/recurrences",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-cash",
        type: "link",
        label: "Caixa e transferências",
        suffix: "/financial/cash",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-movements",
        type: "link",
        label: "Movimentações",
        suffix: "/financial/movements",
        match: "prefix",
        permission: "financial.read",
      },
      {
        id: "financial-accounts",
        type: "link",
        label: "Contas financeiras",
        suffix: "/financial/accounts",
        match: "prefix",
        permission: "financial.read",
      },
    ],
  },
  {
    id: "access",
    type: "link",
    label: "Meu acesso",
    icon: "shield-check",
    suffix: "/access",
    match: "exact",
    permission: "financial.read",
  },
];

export function visibleNavigation(
  items: readonly ApplicationNavigationItem[],
  organization: AuthorizedOrganization | null,
): ApplicationNavigationItem[] {
  const visibleItems: ApplicationNavigationItem[] = [];

  for (const item of items) {
    if (!canPresent(organization, item.permission)) {
      continue;
    }

    if (item.type === "link") {
      visibleItems.push(item);
      continue;
    }

    const children = visibleNavigation(item.children, organization);

    if (children.length === 0) {
      continue;
    }

    visibleItems.push({
      ...item,
      children,
    });
  }

  return visibleItems;
}

function resolveNavigation(
  items: readonly ApplicationNavigationItem[],
  basePath: string,
): ResolvedNavigationItem[] {
  return items.map((item) => {
    if (item.type === "link") {
      return {
        ...item,
        href: basePath + item.suffix,
      };
    }

    return {
      ...item,
      children: resolveNavigation(item.children, basePath),
    };
  });
}

export function navigationForOrganization(
  organization: AuthorizedOrganization,
): ResolvedNavigationItem[] {
  const items = visibleNavigation(applicationNavigation, organization);

  return resolveNavigation(items, organizationPath(organization.public_id));
}

export function isNavigationLinkActive(
  item: ResolvedNavigationLink,
  pathname: string,
): boolean {
  if (item.match === "exact") {
    return pathname === item.href;
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function isNavigationItemActive(
  item: ResolvedNavigationItem,
  pathname: string,
): boolean {
  if (item.type === "link") {
    return isNavigationLinkActive(item, pathname);
  }

  return item.children.some((child) => isNavigationItemActive(child, pathname));
}
