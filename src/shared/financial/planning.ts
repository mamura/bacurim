import type { ApiPaginatedCollection, ApiResource } from "@shared/http";
import { ApiError } from "@shared/http";
import type { OrganizationRequestScope } from "@shared/organizations/request-scope";

import { validCivilDate } from "./values";

export interface SchedulePart {
  sequence: number;
  commitment_public_id: string;
  original_amount: string;
  original_due_date: string;
  expected_amount: string;
  valid_amount: string | null;
  due_date: string;
  version: number;
  cancelled_at: string | null;
  has_realizations: boolean;
}
export interface Schedule {
  public_id: string;
  event_public_id: string;
  created_by: string;
  parts: SchedulePart[];
}
export interface RecurrenceTemplate {
  description: string;
  nature: "income" | "cost" | "expense";
  amount: string;
  category_public_id: string;
  due_days: number;
}
export interface Recurrence {
  public_id: string;
  template: RecurrenceTemplate;
  starts_on: string;
  frequency: "daily" | "weekly" | "monthly" | "yearly";
  interval: number;
  status: "active" | "terminated";
  version: number;
  created_by: string;
  occurrences?: { occurrence_date: string; event_public_id: string }[];
}
export interface ImportMapping {
  columns: Record<string, string>;
  defaults?: Record<string, string>;
  date_format: string;
  amount_format: string;
  category_map?: Record<string, string>;
  account_map?: Record<string, string>;
}
export interface ImportBatch {
  public_id: string;
  filename: string;
  file_hash: string;
  columns: string[];
  mapping: ImportMapping | null;
  status: string;
  version: number;
  created_by: string;
  counts: Record<string, number>;
  results?: unknown[];
}
export interface ImportRow {
  public_id: string;
  row_number: number;
  raw: Record<string, string>;
  candidate: Record<string, string> | null;
  errors: Record<string, unknown> | unknown[];
  possible_duplicate: boolean;
  accept_duplicate: boolean;
  status: "unmapped" | "ready" | "invalid" | "confirmed";
  result: Record<string, unknown> | null;
  operation_key: string;
}
export interface Quality {
  availability?: "no_data" | "available" | "partial";
  coverage: string;
  source_count?: number;
  reasons: string[];
}
export interface ReportPeriod {
  from: string;
  through: string;
  observed_through: string;
}
export interface ResultReport {
  period: ReportPeriod;
  reference_date: string;
  currency: "BRL";
  income: string | null;
  cost: string | null;
  expense: string | null;
  result: string | null;
  composition: {
    category_public_id: string;
    category_name: string;
    result_contribution: string;
    source_count: number;
    nature: string;
    amount: string;
  }[];
  quality: Quality;
  owner_view: {
    economic_result: string | null;
    owner_distributions_cash: string | null;
    retained_result_indicator: string | null;
  } | null;
}
export interface CashReport {
  period: ReportPeriod;
  reference_date: string;
  currency: "BRL";
  initial_balance: string | null;
  final_balance: string | null;
  known_initial_balance: string | null;
  known_final_balance: string | null;
  external_inflows: string | null;
  external_outflows: string | null;
  internal_inflows: string | null;
  internal_outflows: string | null;
  opening_adjustments: string | null;
  unknown_initial_accounts: string[];
  unknown_final_accounts: string[];
  accounts: {
    public_id: string;
    name: string;
    status: string;
    initial_balance: string | null;
    closing_balance: string | null;
  }[];
  quality: Quality;
}
export interface ForecastMonth {
  month: string;
  from: string;
  through: string;
  opening_balance: string | null;
  expected_inflows: string | null;
  expected_outflows: string | null;
  closing_balance: string | null;
  overdue_inflows: string | null;
  overdue_outflows: string | null;
  source_count: number;
  quality: Quality;
}
export interface Forecast {
  reference_date: string;
  currency: "BRL";
  horizon_months: number;
  opening_sources: {
    account_public_id: string;
    opening_public_id: string | null;
    opening_date: string | null;
    balance: string | null;
  }[];
  initial_balance: string | null;
  known_initial_balance: string | null;
  months: ForecastMonth[];
  quality: Quality;
}
export interface Source {
  public_id?: string;
  event_public_id?: string;
  commitment_public_id?: string;
  movement_public_id?: string;
  recurrence_public_id?: string;
  category_public_id?: string;
  category_name?: string;
  description?: string;
  nature?: string;
  amount?: string;
  pending_amount?: string;
  source_kind?: string;
  overdue?: boolean;
  direction?: string;
  origin?: string;
  type?: string;
  kind?: string;
  effective_date?: string;
  competence_date?: string;
  due_date?: string;
  occurrence_date?: string;
  date?: string;
  source_public_id?: string;
  provenance?: Record<string, unknown>;
  [key: string]: unknown;
}
interface Models {
  schedule: Schedule;
  recurrence: Recurrence;
  batch: ImportBatch;
  row: ImportRow;
  result: ResultReport;
  cash: CashReport;
  forecast: Forecast;
  source: Source;
}
type Kind = keyof Models;
export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
export const isUuid = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v);
const text = (v: unknown) => typeof v === "string";
const amount = (v: unknown) =>
  typeof v === "string" && /^-?(0|[1-9][0-9]*)\.[0-9]{2}$/.test(v);
const nullableAmount = (v: unknown) => v === null || amount(v);
const date = (v: unknown) => typeof v === "string" && validCivilDate(v);
const quality = (v: unknown) =>
  isObject(v) &&
  (v.availability === undefined ||
    ["no_data", "available", "partial"].includes(String(v.availability))) &&
  text(v.coverage) &&
  (v.source_count === undefined || Number.isSafeInteger(v.source_count)) &&
  Array.isArray(v.reasons) &&
  v.reasons.every(text);
function valid(kind: Kind, v: unknown): boolean {
  if (!isObject(v)) return false;
  if (kind === "source") return amount(v.amount ?? v.pending_amount);
  if (kind === "schedule")
    return (
      isUuid(v.public_id) &&
      isUuid(v.event_public_id) &&
      Array.isArray(v.parts) &&
      v.parts.every(
        (p) =>
          isObject(p) &&
          isUuid(p.commitment_public_id) &&
          amount(p.original_amount) &&
          date(p.due_date) &&
          Number.isSafeInteger(p.version) &&
          typeof p.has_realizations === "boolean",
      )
    );
  if (kind === "recurrence")
    return (
      isUuid(v.public_id) &&
      Number.isSafeInteger(v.version) &&
      isObject(v.template) &&
      amount(v.template.amount) &&
      text(v.template.description) &&
      isUuid(v.template.category_public_id) &&
      date(v.starts_on) &&
      ["daily", "weekly", "monthly", "yearly"].includes(String(v.frequency)) &&
      ["active", "terminated"].includes(String(v.status)) &&
      (v.occurrences === undefined ||
        (Array.isArray(v.occurrences) &&
          v.occurrences.every(
            (o) =>
              isObject(o) &&
              date(o.occurrence_date) &&
              isUuid(o.event_public_id),
          )))
    );
  if (kind === "batch")
    return (
      isUuid(v.public_id) &&
      text(v.filename) &&
      Number.isSafeInteger(v.version) &&
      Array.isArray(v.columns) &&
      v.columns.every(text) &&
      isObject(v.counts) &&
      (v.mapping === null ||
        (isObject(v.mapping) && isObject(v.mapping.columns)))
    );
  if (kind === "row")
    return (
      isUuid(v.public_id) &&
      Number.isSafeInteger(v.row_number) &&
      isObject(v.raw) &&
      (v.candidate === null || isObject(v.candidate)) &&
      ["unmapped", "ready", "invalid", "confirmed"].includes(
        String(v.status),
      ) &&
      typeof v.possible_duplicate === "boolean"
    );
  if (!date(v.reference_date) || v.currency !== "BRL" || !quality(v.quality))
    return false;
  if (kind === "forecast")
    return (
      nullableAmount(v.initial_balance) &&
      nullableAmount(v.known_initial_balance) &&
      v.horizon_months === 12 &&
      Array.isArray(v.opening_sources) &&
      Array.isArray(v.months) &&
      v.months.length === 12 &&
      v.months.every(
        (m, i) =>
          isObject(m) &&
          m.month ===
            monthlyDate(String(v.reference_date).slice(0, 7) + "-01", i).slice(
              0,
              7,
            ) &&
          date(m.from) &&
          date(m.through) &&
          nullableAmount(m.opening_balance) &&
          nullableAmount(m.closing_balance) &&
          nullableAmount(m.expected_inflows) &&
          nullableAmount(m.expected_outflows),
      )
    );
  if (
    !isObject(v.period) ||
    !date(v.period.from) ||
    !date(v.period.through) ||
    !date(v.period.observed_through)
  )
    return false;
  if (kind === "result")
    return (
      ["income", "cost", "expense", "result"].every((k) =>
        nullableAmount(v[k]),
      ) && Array.isArray(v.composition)
    );
  return (
    nullableAmount(v.initial_balance) &&
    nullableAmount(v.final_balance) &&
    [
      "external_inflows",
      "external_outflows",
      "internal_inflows",
      "internal_outflows",
      "opening_adjustments",
      "known_initial_balance",
      "known_final_balance",
    ].every((k) => nullableAmount(v[k])) &&
    Array.isArray(v.accounts)
  );
}
export function readPlanning<K extends Kind>(kind: K, v: unknown): Models[K] {
  if (!valid(kind, v)) throw new ApiError("invalid-response");
  return v as Models[K];
}
export function createPlanningServices(
  scope: Pick<OrganizationRequestScope, "request">,
) {
  return {
    async get<K extends Kind>(
      kind: K,
      path: string,
      query: Record<string, string | number | undefined> = {},
      signal?: AbortSignal,
    ) {
      const r = await scope.request<ApiResource<unknown>>(
        path,
        { query, signal },
        "resource",
      );
      return readPlanning(kind, r.data?.data);
    },
    async list<K extends Kind>(
      kind: K,
      path: string,
      query: Record<string, string | number | undefined> = {},
      signal?: AbortSignal,
    ) {
      const r = await scope.request<unknown>(
        path,
        { query, signal },
        "resource",
      );
      const v = r.data;
      if (
        !isObject(v) ||
        !Array.isArray(v.data) ||
        !isObject(v.meta) ||
        !isObject(v.links) ||
        !["current_page", "last_page", "per_page", "total"].every((k) =>
          Number.isSafeInteger(
            v.meta && (v.meta as Record<string, unknown>)[k],
          ),
        )
      )
        throw new ApiError("invalid-response");
      v.data.forEach((x) => readPlanning(kind, x));
      return v as unknown as ApiPaginatedCollection<Models[K]>;
    },
    async upload(file: File, key: string) {
      const body = new FormData();
      body.append("file", file);
      const r = await scope.request<ApiResource<unknown>>(
        "imports",
        {
          method: "POST",
          body,
          headers: { "Idempotency-Key": key },
          retries: 0,
          timeoutMs: 120000,
        },
        "resource",
      );
      return readPlanning("batch", r.data?.data);
    },
  };
}
export function decimal(cents: bigint): string {
  const sign = cents < BigInt(0) ? "-" : "";
  const v = (cents < BigInt(0) ? -cents : cents).toString().padStart(3, "0");
  return sign + v.slice(0, -2) + "." + v.slice(-2);
}
export function monthlyDate(anchor: string, offset: number): string {
  const year = Number(anchor.slice(0, 4)),
    month = Number(anchor.slice(5, 7)) - 1 + offset,
    day = Number(anchor.slice(8));
  const last = new Date(Date.UTC(year, month + 1, 0));
  return new Date(
    Date.UTC(
      last.getUTCFullYear(),
      last.getUTCMonth(),
      Math.min(day, last.getUTCDate()),
    ),
  )
    .toISOString()
    .slice(0, 10);
}
export function distribute(total: string, count: number, first: string) {
  const value = BigInt(total.replace(".", ""));
  if (
    !Number.isInteger(count) ||
    count < 2 ||
    count > 120 ||
    value < BigInt(count) ||
    !validCivilDate(first)
  )
    throw new Error("Informe 2 a 120 parcelas positivas e uma data válida.");
  const base = value / BigInt(count);
  return Array.from({ length: count }, (_, i) => ({
    amount: decimal(i === count - 1 ? base + (value % BigInt(count)) : base),
    due_date: monthlyDate(first, i),
  }));
}
