"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
const allowed = [
  "from",
  "through",
  "nature",
  "category_public_id",
  "account_public_id",
  "page",
  "compare_from",
  "compare_through",
];
export function useReportFilters() {
  const params = useSearchParams(),
    pathname = usePathname(),
    router = useRouter();
  const key = params.toString();
  const query = useMemo(
    () =>
      Object.fromEntries(
        [...new URLSearchParams(key)].filter(([name]) =>
          allowed.includes(name),
        ),
      ),
    [key],
  );
  const update = (values: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    for (const [name, value] of Object.entries(values))
      if (allowed.includes(name) && value !== undefined && value !== "")
        next.set(name, String(value));
    router.replace(pathname + (next.size ? "?" + next : ""), { scroll: false });
  };
  return { query, key: JSON.stringify(query), update };
}
