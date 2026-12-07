"use client";

import { X } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

interface ApplicationFrameProps {
  children: ReactNode;
  navigation?: ReactNode;
  header?: ReactNode;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

export function ApplicationFrame({
  children,
  navigation,
  header,
  mobileOpen = false,
  onMobileOpenChange,
}: ApplicationFrameProps) {
  const navigationId = useId();

  const mobilePanelRef = useRef<HTMLDivElement>(null);

  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isMobileNavigationOpen = navigation != null && mobileOpen;

  useEffect(() => {
    if (!isMobileNavigationOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    const panel = mobilePanelRef.current;

    const firstFocusable =
      panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);

    (firstFocusable ?? panel)?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;

      previousFocusRef.current?.focus();
    };
  }, [isMobileNavigationOpen]);

  useEffect(() => {
    if (!isMobileNavigationOpen) {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 64rem)");

    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        onMobileOpenChange?.(false);
      }
    };

    if (mediaQuery.matches) {
      onMobileOpenChange?.(false);
    }

    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, [isMobileNavigationOpen, onMobileOpenChange]);

  function handleMobileNavigationKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onMobileOpenChange?.(false);
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const panel = mobilePanelRef.current;

    if (!panel) {
      return;
    }

    const focusableElements = Array.from(
      panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter((element) => element.getClientRects().length > 0);

    if (focusableElements.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === panel)
    ) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-text-primary">
      {header != null && (
        <div className="relative z-30 shrink-0" inert={isMobileNavigationOpen}>
          {header}
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {navigation != null && (
          <aside
            aria-label="Navegação desktop"
            className="relative z-10 hidden h-full shrink-0 lg:block"
          >
            {navigation}
          </aside>
        )}

        <main
          className="min-h-0 min-w-0 flex-1 overflow-y-auto"
          inert={isMobileNavigationOpen}
        >
          <div id="application-content" className="min-w-0">
            {children}
          </div>
        </main>
      </div>

      {navigation != null && isMobileNavigationOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/50"
            onClick={() => onMobileOpenChange?.(false)}
          />

          <div
            id={navigationId}
            ref={mobilePanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navegação mobile"
            tabIndex={-1}
            onKeyDown={handleMobileNavigationKeyDown}
            className="absolute inset-y-0 left-0 flex h-full max-w-[calc(100vw-3rem)] flex-col bg-white shadow-lg"
          >
            <div className="flex min-h-14 shrink-0 items-center justify-end border-b border-slate-200 px-3">
              <button
                type="button"
                aria-label="Fechar navegação"
                onClick={() => onMobileOpenChange?.(false)}
                className="flex size-10 items-center justify-center text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <X size={22} aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden">{navigation}</div>
          </div>
        </div>
      )}
    </div>
  );
}
