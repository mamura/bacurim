"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

import type { ResolvedNavigationGroup } from "../model/navigation";
import { isNavigationItemActive } from "../model/navigation";
import { navigationIcons } from "./navigation-icons";
import { NavigationLink } from "./navigation-link";

interface NavigationGroupProps {
  item: ResolvedNavigationGroup;
  pathname: string;
  collapsed: boolean;
  nested?: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  onNavigate?: () => void;
}

export function NavigationGroup({
  item,
  pathname,
  collapsed,
  nested = false,
  onCollapsedChange,
  onNavigate,
}: NavigationGroupProps) {
  const groupId = useId();

  const isActive = isNavigationItemActive(item, pathname);

  const [expansionOverride, setExpansionOverride] = useState<{
    pathname: string;
    expanded: boolean;
  } | null>(null);

  const expanded =
    expansionOverride?.pathname === pathname
      ? expansionOverride.expanded
      : isActive;

  const Icon = item.icon ? navigationIcons[item.icon] : undefined;

  const layoutClassName = nested
    ? "min-h-9 gap-2 px-3"
    : `min-h-11 gap-3 border-l-[3px] px-4 ${
        collapsed ? "lg:justify-center lg:gap-0 lg:px-0" : ""
      }`;

  const appearanceClassName = nested
    ? isActive
      ? "bg-primary/5 text-primary"
      : "text-slate-600 hover:bg-slate-50"
    : isActive
      ? "border-primary bg-primary/5 text-primary"
      : "border-transparent text-slate-700 hover:bg-slate-50";

  function handleToggle() {
    const isDesktop = window.matchMedia("(min-width: 64rem)").matches;

    if (collapsed && isDesktop) {
      onCollapsedChange(false);

      setExpansionOverride({
        pathname,
        expanded: true,
      });

      return;
    }

    setExpansionOverride({
      pathname,
      expanded: !expanded,
    });
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={groupId}
        title={collapsed && !nested ? item.label : undefined}
        onClick={handleToggle}
        className={`flex w-full items-center text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${layoutClassName} ${appearanceClassName}`}
      >
        {Icon && (
          <Icon
            size={20}
            strokeWidth={1.8}
            className="shrink-0"
            aria-hidden="true"
          />
        )}

        {collapsed && !nested && !Icon && (
          <span className="hidden lg:inline" aria-hidden="true">
            {item.label.slice(0, 1)}
          </span>
        )}

        <span
          className={`min-w-0 flex-1 truncate ${
            collapsed && !nested ? "lg:sr-only" : ""
          }`}
        >
          {item.label}
        </span>

        <ChevronDown
          size={16}
          strokeWidth={1.8}
          aria-hidden="true"
          className={`shrink-0 text-slate-400 motion-safe:transition-transform motion-safe:duration-200 ${
            expanded ? "rotate-180" : ""
          } ${collapsed && !nested ? "lg:hidden" : ""}`}
        />
      </button>

      <div
        id={groupId}
        hidden={!expanded}
        className={collapsed ? "lg:hidden" : ""}
      >
        <ul className="my-1 ml-6 mr-2 space-y-1 border-l border-slate-200 pl-2">
          {item.children.map((child) => (
            <li key={child.id}>
              {child.type === "link" ? (
                <NavigationLink
                  item={child}
                  pathname={pathname}
                  collapsed={collapsed}
                  nested
                  onNavigate={onNavigate}
                />
              ) : (
                <NavigationGroup
                  item={child}
                  pathname={pathname}
                  collapsed={collapsed}
                  nested
                  onCollapsedChange={onCollapsedChange}
                  onNavigate={onNavigate}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
