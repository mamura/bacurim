import type {
  ApiPaginatedCollection,
  ApiResource,
  HttpRequestOptions,
} from "@shared/http";
import { ApiError } from "@shared/http";
import type { OrganizationRequestScope } from "@shared/organizations/request-scope";

import { validCivilDate } from "./values";

export interface Realization {
  public_id: string;
  commitment_public_id: string;
  movement_public_id: string;
  amount: string;
  currency: "BRL";
  effective_date: string;
  created_by: string;
  created_at: string;
  reversed?: boolean;
}
export interface Movement {
  public_id: string;
  account_public_id: string;
  direction: "in" | "out";
  amount: string;
  currency: "BRL";
  effective_date: string;
  origin:
    | "receipt"
    | "payment"
    | "transfer"
    | "reversal"
    | "opening"
    | "distribution"
    | "distribution_return";
  source_public_id: string;
  reverses_public_id: string | null;
  reason: string | null;
  created_by: string;
  created_at: string;
}
export interface Transfer {
  public_id: string;
  source_account_public_id: string;
  destination_account_public_id: string;
  out_movement_public_id: string;
  in_movement_public_id: string;
  amount: string;
  currency: "BRL";
  effective_date: string;
  created_by: string;
  created_at: string;
}
export interface AccountBalance {
  account_public_id: string;
  balance: string | null;
  currency: "BRL";
  source: "ledger" | "unavailable";
  reference_date: string;
  as_of: string;
}
export interface Revision {
  resource_public_id: string;
  actor_public_id: string;
  occurred_at: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown>;
}
type Kind = "realization" | "movement" | "transfer" | "balance" | "revision";
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;
const uuid = (v: unknown) =>
  typeof v === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v);
const money = (v: unknown) =>
  typeof v === "string" && /^(0|[1-9][0-9]{0,15})\.[0-9]{2}$/.test(v);
const date = (v: unknown) => typeof v === "string" && validCivilDate(v);
function valid(kind: Kind, v: unknown): boolean {
  if (!object(v)) return false;
  if (kind === "balance")
    return (
      uuid(v.account_public_id) &&
      v.currency === "BRL" &&
      date(v.reference_date) &&
      typeof v.as_of === "string" &&
      (v.source === "unavailable"
        ? v.balance === null
        : v.source === "ledger" &&
          typeof v.balance === "string" &&
          /^-?(0|[1-9][0-9]*)\.[0-9]{2}$/.test(v.balance))
    );
  if (kind === "revision")
    return (
      uuid(v.resource_public_id) &&
      uuid(v.actor_public_id) &&
      typeof v.occurred_at === "string" &&
      (v.before === null || object(v.before)) &&
      object(v.after)
    );
  if (
    !uuid(v.public_id) ||
    !money(v.amount) ||
    v.currency !== "BRL" ||
    !date(v.effective_date) ||
    !uuid(v.created_by) ||
    typeof v.created_at !== "string"
  )
    return false;
  if (kind === "realization")
    return (
      uuid(v.commitment_public_id) &&
      uuid(v.movement_public_id) &&
      (v.reversed === undefined || typeof v.reversed === "boolean")
    );
  if (kind === "transfer")
    return [
      "source_account_public_id",
      "destination_account_public_id",
      "out_movement_public_id",
      "in_movement_public_id",
    ].every((k) => uuid(v[k]));
  return (
    uuid(v.account_public_id) &&
    ["in", "out"].includes(String(v.direction)) &&
    [
      "receipt",
      "payment",
      "transfer",
      "reversal",
      "opening",
      "distribution",
      "distribution_return",
    ].includes(String(v.origin)) &&
    uuid(v.source_public_id) &&
    (v.reverses_public_id === null || uuid(v.reverses_public_id)) &&
    (v.reason === null || typeof v.reason === "string")
  );
}
export function readLifecycle<T>(kind: Kind, v: unknown): T {
  if (!valid(kind, v)) throw new ApiError("invalid-response");
  return v as T;
}
export function createLifecycleServices(
  scope: Pick<OrganizationRequestScope, "request">,
) {
  async function get<T>(
    kind: Kind,
    path: string,
    options?: HttpRequestOptions,
  ) {
    const r = await scope.request<ApiResource<unknown>>(
      path,
      options,
      "resource",
    );
    return readLifecycle<T>(kind, r.data?.data);
  }
  async function list<T>(
    kind: Kind,
    path: string,
    query: Record<string, string | number | undefined> = {},
    signal?: AbortSignal,
  ) {
    const r = await scope.request<unknown>(path, { query, signal }, "resource");
    const v = r.data;
    if (
      !object(v) ||
      !Array.isArray(v.data) ||
      !object(v.meta) ||
      !object(v.links) ||
      !["current_page", "last_page", "per_page", "total"].every((k) =>
        Number.isSafeInteger(v.meta && (v.meta as Record<string, unknown>)[k]),
      ) ||
      Number(v.meta.current_page) < 1 ||
      Number(v.meta.last_page) < 1 ||
      Number(v.meta.per_page) < 1 ||
      Number(v.meta.total) < 0
    )
      throw new ApiError("invalid-response");
    v.data.forEach((x) => readLifecycle(kind, x));
    return v as unknown as ApiPaginatedCollection<T>;
  }
  async function write(
    path: string,
    body: Record<string, unknown>,
    key: string,
    method: "POST" | "PATCH" = "POST",
  ) {
    const r = await scope.request<ApiResource<Record<string, unknown>>>(
      path,
      {
        method,
        body,
        headers: { "Idempotency-Key": key },
        retries: 0,
      },
      "resource",
    );
    if (!object(r.data?.data) || !uuid(r.data.data.public_id))
      throw new ApiError("invalid-response");
    if (/\/(receipts|payments)$/.test(path))
      readLifecycle("realization", r.data.data);
    if (path === "financial-transfers") readLifecycle("transfer", r.data.data);
    if (path.endsWith("/reversal")) readLifecycle("movement", r.data.data);
    return r.data.data;
  }
  const id = encodeURIComponent;
  return {
    write,
    realizations: (commitment: string, page = 1, signal?: AbortSignal) =>
      list<Realization>(
        "realization",
        "financial-commitments/" + id(commitment) + "/realizations",
        { page, sort: "-effective_date" },
        signal,
      ),
    realization: (value: string) =>
      get<Realization>("realization", "financial-realizations/" + id(value)),
    movements: (
      query: Record<string, string | number | undefined>,
      signal?: AbortSignal,
    ) => list<Movement>("movement", "financial-movements", query, signal),
    movement: (value: string) =>
      get<Movement>("movement", "financial-movements/" + id(value)),
    transfers: (page = 1, signal?: AbortSignal) =>
      list<Transfer>(
        "transfer",
        "financial-transfers",
        { page, sort: "-effective_date" },
        signal,
      ),
    transfer: (value: string) =>
      get<Transfer>("transfer", "financial-transfers/" + id(value)),
    balance: (value: string, signal?: AbortSignal) =>
      get<AccountBalance>(
        "balance",
        "financial-accounts/" + id(value) + "/balance",
        { signal },
      ),
    history: (
      kind: "financial-commitments" | "economic-events",
      value: string,
      page = 1,
      signal?: AbortSignal,
    ) =>
      list<Revision>(
        "revision",
        kind + "/" + id(value) + "/history",
        { page, sort: "-created_at" },
        signal,
      ),
  };
}
export function cents(amount: string): bigint {
  return BigInt(amount.replace(".", ""));
}
