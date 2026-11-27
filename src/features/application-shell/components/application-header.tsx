"use client";

import { useActiveOrganization } from "@shared/organizations/active-organization";
import { organizationPath } from "@shared/organizations/resolution";
import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { UserAccountMenu } from "./user-account-menu";

export function ApplicationHeader({
  onOpenNavigation,
  mobileOpen = false,
}: {
  onOpenNavigation?: () => void;
  mobileOpen?: boolean;
}) {
  const { active } = useActiveOrganization();

  const homeHref = active
    ? organizationPath(active.public_id)
    : "/app";

  return (
    <header className="grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-slate-200/80 bg-white px-4 py-3 shadow-sm sm:px-6 lg:flex">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center justify-self-start text-slate-600 transition hover:bg-slate-50 lg:hidden"
        aria-label="Abrir navegação"
        aria-expanded={mobileOpen}
        onClick={onOpenNavigation}
      >
        <Menu size={24} aria-hidden="true" />
      </button>

      <Link
        href={homeHref}
        className="flex min-w-0 items-center justify-self-center"
      >
        <Image
          src="/images/logo-bacurim.png"
          alt="Bacurim"
          width={160}
          height={48}
          className="h-9 w-auto object-contain"
          preload
        />
      </Link>

      <div className="min-w-0 justify-self-end lg:ml-auto">
        <UserAccountMenu />
      </div>
    </header>
  );
}
