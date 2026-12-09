import { cents } from "@shared/financial/lifecycle";

import { maybeMoney } from "./report-presentation";
export function AmountChart({
  title,
  items,
}: {
  title: string;
  items: { label: string; value: string | null | undefined }[];
}) {
  const abs = (n: bigint) => (n < BigInt(0) ? -n : n);
  const max = items.reduce(
    (value, item) =>
      item.value && abs(cents(item.value)) > value
        ? abs(cents(item.value))
        : value,
    BigInt(0),
  );
  return (
    <figure className="space-y-4">
      <figcaption className="font-semibold">{title}</figcaption>
      <div aria-hidden="true" className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="space-y-1">
            <p className="text-sm break-words">
              {item.label}: {maybeMoney(item.value)}
            </p>
            <div className="h-3 rounded bg-border">
              <div
                className="h-3 rounded bg-primary"
                style={{
                  width:
                    item.value && max > BigInt(0)
                      ? Number((abs(cents(item.value)) * BigInt(10000)) / max) /
                          100 +
                        "%"
                      : "0%",
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">{title} — alternativa tabular</caption>
          <thead>
            <tr>
              <th scope="col" className="p-2">
                Composição
              </th>
              <th scope="col" className="p-2">
                Valor (BRL)
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-t border-border">
                <th scope="row" className="p-2 font-normal">
                  {item.label}
                </th>
                <td className="p-2 whitespace-nowrap tabular-nums">
                  {maybeMoney(item.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
