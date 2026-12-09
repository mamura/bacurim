import type { ReportPeriod } from "@shared/financial/planning";
import { formatDate, formatMoney } from "@shared/financial/values";
export const maybeMoney = (value: string | null | undefined) =>
  value === null || value === undefined ? "Indisponível" : formatMoney(value);
export function Metrics({
  items,
  describedBy,
}: {
  items: Record<string, string | null | undefined>;
  describedBy?: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(items).map(([label, value]) => (
        <div
          key={label}
          role="group"
          aria-label={label}
          aria-describedby={describedBy}
          className="rounded border border-border bg-surface p-4"
        >
          <dl>
            <dt className="text-sm">{label} (BRL)</dt>
            <dd className="heading-lg break-words tabular-nums">
              {maybeMoney(value)}
            </dd>
          </dl>
        </div>
      ))}
    </div>
  );
}
export function PeriodLabel({
  period,
  reference,
}: {
  period: ReportPeriod;
  reference: string;
}) {
  return (
    <p>
      Período inclusivo: {formatDate(period.from)} a{" "}
      {formatDate(period.through)}. Observado até{" "}
      {formatDate(period.observed_through)}. Referência empresarial:{" "}
      {formatDate(reference)}. Moeda: BRL.
    </p>
  );
}
