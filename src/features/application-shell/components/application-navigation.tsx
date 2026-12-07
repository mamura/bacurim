"use client";

import { useActiveOrganization } from "@shared/organizations/active-organization";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { usePathname } from "next/navigation";
import { useId } from "react";

import { navigationForOrganization } from "../model/navigation";
import { NavigationGroup } from "./navigation-group";
import { NavigationLink } from "./navigation-link";

interface ApplicationNavigationProps {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  onNavigate?: () => void;
}

export function ApplicationNavigation({
  collapsed,
  onCollapsedChange,
  onNavigate,
}: ApplicationNavigationProps) {
  const { active } = useActiveOrganization();
  const pathname = usePathname();
  const navigationId = useId();

  const items = active ? navigationForOrganization(active) : [];

  return (
    <div
      className={`flex h-full w-56 shrink-0 flex-col border-r border-slate-200/80 bg-white text-slate-700 motion-safe:transition-[width] motion-safe:duration-200 lg:shadow-[2px_0_8px_rgba(15,23,42,0.04)] ${
        collapsed ? "lg:w-16" : "lg:w-56"
      }`}
    >
      <div
        className={`hidden shrink-0 items-center px-3 py-3 lg:flex ${
          collapsed ? "justify-center" : "justify-end"
        }`}
      >
        <button
          type="button"
          aria-label={collapsed ? "Expandir navegação" : "Recolher navegação"}
          aria-expanded={!collapsed}
          aria-controls={navigationId}
          title={collapsed ? "Expandir navegação" : "Recolher navegação"}
          onClick={() => onCollapsedChange(!collapsed)}
          className="flex size-10 items-center justify-center text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {collapsed ? (
            <PanelLeftOpen size={20} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        id={navigationId}
        aria-label="Navegação principal"
        className="min-h-0 flex-1 overflow-y-auto py-3"
      >
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id}>
              {item.type === "link" ? (
                <NavigationLink
                  item={item}
                  pathname={pathname}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              ) : (
                <NavigationGroup
                  item={item}
                  pathname={pathname}
                  collapsed={collapsed}
                  onCollapsedChange={onCollapsedChange}
                  onNavigate={onNavigate}
                />
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
