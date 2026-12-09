"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useWorkspace } from "./workspace";
export function ReportReturn() {
  const { base } = useWorkspace();
  const candidate = useSearchParams().get("returnTo");
  let href: string | undefined;
  if (candidate)
    try {
      const url = new URL(candidate, "https://bacurim.invalid");
      if (
        url.origin === "https://bacurim.invalid" &&
        (url.pathname === base + "/reports/result" ||
          url.pathname === base + "/reports/cash" ||
          url.pathname === base + "/forecast")
      )
        href = url.pathname + url.search;
    } catch {}
  return href ? (
    <p>
      <Link className="underline" href={href}>
        Voltar à composição com os filtros anteriores
      </Link>
    </p>
  ) : null;
}
