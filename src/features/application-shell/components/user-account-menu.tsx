"use client";

import { useSession } from "@shared/auth/session-provider";
import { useActiveOrganization } from "@shared/organizations/active-organization";
import {
  ChevronDown,
  ChevronRight,
  LockKeyhole,
  LogOut,
  Mail,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function UserAccountMenu() {
  const { user, store, status } = useSession();
  const { active, canSwitch } = useActiveOrganization();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const companyName = active?.name ?? "Sem empresa ativa";
  const userName = user?.name ?? "Usuário";

  const nameParts = userName.trim().split(/\s+/).filter(Boolean);

  const userInitials = (
    nameParts.length > 1
      ? `${nameParts[0]?.[0]}${nameParts.at(-1)?.[0]}`
      : (nameParts[0]?.[0] ?? "U")
  ).toUpperCase();

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        className="flex max-w-full items-center gap-3 bg-white px-3 py-2 text-left transition hover:bg-slate-50"
        aria-label="Minha conta"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((current) => !current)}
      >
        <div className="hidden min-w-0 max-w-48 sm:block">
          <p className="truncate text-xs font-medium text-slate-600">
            {companyName}
          </p>

          <p className="truncate text-sm font-semibold text-slate-600">
            {userName}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
          {userInitials}
        </div>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`hidden shrink-0 text-slate-400 transition-transform sm:block ${
            menuOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {menuOpen && (
        <div className="absolute right-0 z-50 mt-3 w-[min(18rem,calc(100vw-2rem))] border border-slate-200 bg-white shadow-lg">
          <div className="p-5">
            <h2 className="mb-5 text-base font-semibold text-slate-600">
              Minha conta
            </h2>

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold text-slate-700">
                {userInitials}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-600">
                  {userName}
                </p>

                <p className="truncate text-xs text-slate-500">{companyName}</p>

                {user?.email && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={14} className="shrink-0" aria-hidden="true" />

                    <span className="truncate">{user.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {canSwitch && (
            <div className="border-t border-slate-200">
              <button
                type="button"
                className="w-full px-5 py-4 text-left font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary"
                onClick={() => {
                  setMenuOpen(false);
                  router.push("/app");
                }}
              >
                Trocar empresa
              </button>
            </div>
          )}
          <div className="border-t border-slate-200">
            <button
              type="button"
              disabled
              className="flex w-full items-center gap-3 px-5 py-3 text-left disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-slate-100 text-slate-600">
                <UserRound size={20} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800">Meu perfil</p>

                <p className="text-xs text-slate-500">
                  Gerencie seus dados pessoais
                </p>
              </div>

              <ChevronRight
                size={16}
                className="text-slate-400"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              disabled
              className="flex w-full items-center gap-3 px-5 py-3 text-left disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-slate-100 text-slate-600">
                <LockKeyhole size={20} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800">
                  Alterar senha
                </p>

                <p className="text-xs text-slate-500">Segurança da sua conta</p>
              </div>

              <ChevronRight
                size={16}
                className="text-slate-400"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="border-t border-slate-200">
            <button
              type="button"
              disabled={status !== "authenticated"}
              className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => {
                setMenuOpen(false);
                void store.logout();
              }}
            >
              <LogOut size={20} aria-hidden="true" />
              Sair da aplicação
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
