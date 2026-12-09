import type {
  ApiPaginatedCollection,
  ApiResource,
  HttpRequestOptions,
} from "@shared/http";
import { ApiError } from "@shared/http";
import type { OrganizationRequestScope } from "@shared/organizations/request-scope";

import type {
  AccountInput,
  AccountUpdate,
  CategoryInput,
  CategoryUpdate,
  EconomicEvent,
  EventInput,
  EventUpdate,
  FinancialAccount,
  FinancialCategory,
  FinancialCommitment,
  FinancialQuery,
} from "./contracts";
import { createLifecycleServices } from "./lifecycle";
import { createPlanningServices } from "./planning";
import { validCivilDate } from "./values";
type Resource =
  | "financial-accounts"
  | "financial-categories"
  | "economic-events"
  | "financial-commitments";
const object = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null;
const text = (x: unknown): x is string => typeof x === "string";
const uuid = (x: unknown) =>
  text(x) &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const money = (x: unknown) =>
  text(x) && /^(0|[1-9][0-9]{0,15})\.[0-9]{2}$/.test(x);
const date = (x: unknown) => text(x) && validCivilDate(x);
const oneOf = (x: unknown, choices: string[]) => text(x) && choices.includes(x);
function validResource(resource: Resource, x: unknown): boolean {
  if (
    !object(x) ||
    !uuid(x.public_id) ||
    !Number.isSafeInteger(x.version) ||
    Number(x.version) < 1 ||
    !text(x.created_at) ||
    !text(x.updated_at)
  )
    return false;
  if (resource === "financial-accounts")
    return (
      text(x.name) &&
      oneOf(x.type, ["bank", "digital", "cash", "other"]) &&
      oneOf(x.status, ["active", "inactive"])
    );
  if (resource === "financial-categories")
    return (
      text(x.name) &&
      oneOf(x.nature, ["income", "cost", "expense"]) &&
      oneOf(x.status, ["active", "inactive"]) &&
      (x.parent_public_id === null || uuid(x.parent_public_id)) &&
      typeof x.is_default === "boolean"
    );
  if (resource === "financial-commitments")
    return (
      uuid(x.event_public_id) &&
      oneOf(x.nature, ["receivable", "payable"]) &&
      money(x.expected_amount) &&
      money(x.pending_amount) &&
      money(x.valid_amount) &&
      money(x.realized_amount) &&
      x.currency === "BRL" &&
      date(x.due_date) &&
      date(x.reference_date) &&
      oneOf(x.status, [
        "pending",
        "partially_realized",
        "realized",
        "cancelled",
      ]) &&
      (x.temporal_status === null ||
        oneOf(x.temporal_status, ["overdue", "upcoming"]))
    );
  return (
    text(x.description) &&
    oneOf(x.nature, ["income", "cost", "expense"]) &&
    money(x.amount) &&
    x.currency === "BRL" &&
    date(x.competence_date) &&
    object(x.category) &&
    uuid(x.category.public_id) &&
    text(x.category.name) &&
    x.category.nature === x.nature &&
    oneOf(x.category.status, ["active", "inactive"]) &&
    oneOf(x.origin, ["manual", "import", "recurrence"]) &&
    uuid(x.created_by) &&
    typeof x.editable === "boolean" &&
    oneOf(x.status, ["active", "cancelled"]) &&
    Array.isArray(x.commitments) &&
    x.commitments.length > 0 &&
    x.commitments.every(
      (c) =>
        validResource("financial-commitments", c) &&
        object(c) &&
        c.event_public_id === x.public_id,
    )
  );
}
export function readResource<T>(resource: Resource, value: unknown): T {
  if (!validResource(resource, value)) throw new ApiError("invalid-response");
  return value as T;
}
export function readCollection<T>(
  resource: Resource,
  value: unknown,
): ApiPaginatedCollection<T> {
  if (
    !object(value) ||
    !Array.isArray(value.data) ||
    !object(value.meta) ||
    !object(value.links) ||
    !["current_page", "last_page", "per_page", "total"].every((k) =>
      Number.isSafeInteger(
        value.meta && (value.meta as Record<string, unknown>)[k],
      ),
    )
  )
    throw new ApiError("invalid-response");
  const meta = value.meta;
  if (
    Number(meta.current_page) < 1 ||
    Number(meta.last_page) < 1 ||
    Number(meta.per_page) < 1 ||
    Number(meta.total) < 0
  )
    throw new ApiError("invalid-response");
  value.data.forEach((v) => readResource<T>(resource, v));
  return value as unknown as ApiPaginatedCollection<T>;
}
export function createFinancialServices(
  scope: Pick<OrganizationRequestScope, "request">,
) {
  async function item<T>(
    resource: Resource,
    path: string,
    options?: HttpRequestOptions,
  ) {
    const response = await scope.request<ApiResource<unknown>>(
      path,
      options,
      "resource",
    );
    return readResource<T>(resource, response.data?.data);
  }
  async function list<T>(
    resource: Resource,
    query: FinancialQuery = {},
    path: string = resource,
    signal?: AbortSignal,
  ) {
    const response = await scope.request<unknown>(
      path,
      {
        query: { ...query },
        signal,
      },
      "resource",
    );
    return readCollection<T>(resource, response.data);
  }
  const accounts = {
    list: (q?: FinancialQuery, s?: AbortSignal) =>
      list<FinancialAccount>("financial-accounts", q, undefined, s),
    get: (id: string) =>
      item<FinancialAccount>(
        "financial-accounts",
        "financial-accounts/" + encodeURIComponent(id),
      ),
    create: (body: AccountInput) =>
      item<FinancialAccount>("financial-accounts", "financial-accounts", {
        method: "POST",
        body,
        retries: 0,
      }),
    update: (id: string, body: AccountUpdate) =>
      item<FinancialAccount>(
        "financial-accounts",
        "financial-accounts/" + encodeURIComponent(id),
        { method: "PATCH", body, retries: 0 },
      ),
  };
  const categories = {
    list: (q?: FinancialQuery, s?: AbortSignal) =>
      list<FinancialCategory>("financial-categories", q, undefined, s),
    get: (id: string) =>
      item<FinancialCategory>(
        "financial-categories",
        "financial-categories/" + encodeURIComponent(id),
      ),
    create: (body: CategoryInput) =>
      item<FinancialCategory>("financial-categories", "financial-categories", {
        method: "POST",
        body,
        retries: 0,
      }),
    update: (id: string, body: CategoryUpdate) =>
      item<FinancialCategory>(
        "financial-categories",
        "financial-categories/" + encodeURIComponent(id),
        { method: "PATCH", body, retries: 0 },
      ),
    initialize: () =>
      scope.request("financial-categories/initialize", {
        method: "POST",
        retries: 0,
      }),
  };
  const events = {
    list: (q?: FinancialQuery, s?: AbortSignal) =>
      list<EconomicEvent>("economic-events", q, undefined, s),
    get: (id: string) =>
      item<EconomicEvent>(
        "economic-events",
        "economic-events/" + encodeURIComponent(id),
      ),
    create: (body: EventInput) =>
      item<EconomicEvent>("economic-events", "economic-events", {
        method: "POST",
        body,
        retries: 0,
      }),
    update: (id: string, body: EventUpdate) =>
      item<EconomicEvent>(
        "economic-events",
        "economic-events/" + encodeURIComponent(id),
        { method: "PATCH", body, retries: 0 },
      ),
  };
  const commitments = {
    list: (q?: FinancialQuery, s?: AbortSignal) =>
      list<FinancialCommitment>("financial-commitments", q, undefined, s),
    get: (id: string) =>
      item<FinancialCommitment>(
        "financial-commitments",
        "financial-commitments/" + encodeURIComponent(id),
      ),
    forEvent: (id: string, q?: FinancialQuery) =>
      list<FinancialCommitment>(
        "financial-commitments",
        q,
        "economic-events/" + encodeURIComponent(id) + "/financial-commitments",
      ),
  };
  return {
    accounts,
    categories,
    events,
    commitments,
    lifecycle: createLifecycleServices(scope),
    planning: createPlanningServices(scope),
  };
}
export type FinancialServices = ReturnType<typeof createFinancialServices>;
