"use client";
import type { FinancialQuery } from "@shared/financial/contracts";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
const allowed = [
  "page",
  "filter[account_public_id]",
  "filter[effective_from]",
  "filter[effective_to]",
  "sort",
  "filter[nature]",
  "filter[competence_from]",
  "filter[competence_to]",
  "filter[category_public_id]",
  "filter[due_from]",
  "filter[due_to]",
  "filter[event_public_id]",
];
export function useFinancialFilters(defaults: FinancialQuery = {}) {
  const params = useSearchParams();
  const key = params.toString();
  const pathname = usePathname();
  const router = useRouter();
  const query = useMemo(() => {
    const search = new URLSearchParams(key);
    const result: Record<string, string | number> = {};
    for (const name of allowed) {
      const value = search.get(name);
      if (value)
        result[name] =
          name === "page" ? Math.max(1, Number(value) || 1) : value;
    }
    return result as FinancialQuery;
  }, [key]);
  function update(values: FinancialQuery) {
    const search = new URLSearchParams();
    for (const [name, value] of Object.entries(values)) {
      if (allowed.includes(name) && value !== undefined && value !== "")
        search.set(name, String(value));
    }
    router.replace(pathname + (search.size ? "?" + search.toString() : ""), {
      scroll: false,
    });
  }
  return { key, query: { ...defaults, ...query }, update };
}
