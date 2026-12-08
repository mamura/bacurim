"use client";
import { useOrganizationRequests } from "@shared/organizations/use-organization-requests";
import { useEffect, useMemo, useSyncExternalStore } from "react";

import { FinancialQueryStore } from "./query-store";
import type { FinancialServices } from "./services";
import { createFinancialServices } from "./services";
export function useFinancialServices() {
  const scope = useOrganizationRequests();
  return useMemo(
    () => (scope ? createFinancialServices(scope) : null),
    [scope],
  );
}
export function useFinancialQuery<T>(
  load: (signal: AbortSignal) => Promise<T>,
) {
  const store = useMemo(() => new FinancialQueryStore(load), [load]);
  const state = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
  useEffect(() => {
    // Start after parent scopes activate, including React StrictMode effect replay.
    let active = true;
    queueMicrotask(() => {
      if (active) void store.refresh();
    });
    return () => {
      active = false;
      store.close();
    };
  }, [store]);
  return { ...state, reload: store.refresh };
}
export async function allCategories(
  api: FinancialServices,
  signal?: AbortSignal,
) {
  const first = await api.categories.list(
    { "filter[status]": "all", per_page: 100, sort: "name" },
    signal,
  );
  const rows = [...first.data];
  for (let page = 2; page <= first.meta.last_page; page++) {
    const next = await api.categories.list(
      { "filter[status]": "all", per_page: 100, sort: "name", page },
      signal,
    );
    rows.push(...next.data);
  }
  return rows;
}

export async function allAccounts(
  api: FinancialServices,
  signal?: AbortSignal,
) {
  const first = await api.accounts.list(
    { per_page: 100, sort: "name" },
    signal,
  );
  const accounts = [...first.data];
  for (let page = 2; page <= first.meta.last_page; page++)
    accounts.push(
      ...(
        await api.accounts.list({ per_page: 100, sort: "name", page }, signal)
      ).data,
    );
  return accounts;
}
