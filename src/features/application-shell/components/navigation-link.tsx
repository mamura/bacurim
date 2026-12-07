"use client";

import Link from "next/link";

import type { ResolvedNavigationLink } from "../model/navigation";
import { isNavigationLinkActive } from "../model/navigation";
import { navigationIcons } from "./navigation-icons";

interface NavigationLinkProps {
  item: ResolvedNavigationLink;
  pathname: string;
  collapsed: boolean;
  nested?: boolean;
  onNavigate?: () => void;
}

export function NavigationLink({
  item,
  pathname,
  collapsed,
  nested = false,
  onNavigate,
}: NavigationLinkProps) {
  const isActive = isNavigationLinkActive(item, pathname);
  const isCurrentPage = item.href === pathname;

  const Icon = item.icon ? navigationIcons[item.icon] : undefined;

  const layoutClassName = nested
    ? "min-h-9 gap-2 px-3"
    : `min-h-11 gap-3 border-l-[3px] px-4 ${
        collapsed ? "lg:justify-center lg:gap-0 lg:px-0" : ""
      }`;

  const appearanceClassName = nested
    ? isActive
      ? "bg-primary/5 font-medium text-primary"
      : "font-normal text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    : isActive
      ? "border-primary bg-primary/5 font-medium text-primary"
      : "border-transparent font-medium text-slate-700 hover:bg-slate-50";

  const labelClassName =
    collapsed && !nested ? "min-w-0 truncate lg:sr-only" : "min-w-0 truncate";

  return (
    <Link
      href={item.href}
      onNavigate={() => onNavigate?.()}
      aria-current={isCurrentPage ? "page" : isActive ? "location" : undefined}
      title={collapsed && !nested ? item.label : undefined}
      className={`flex w-full items-center text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${layoutClassName} ${appearanceClassName}`}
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
        <span
          className="hidden text-sm font-medium lg:inline"
          aria-hidden="true"
        >
          {item.label.slice(0, 1)}
        </span>
      )}

      <span className={labelClassName}>{item.label}</span>
    </Link>
  );
}
