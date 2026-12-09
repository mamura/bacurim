"use client";
import { cents } from "@shared/financial/lifecycle";
import type { Forecast } from "@shared/financial/planning";
import { formatDate } from "@shared/financial/values";
import { DataTable, TableCell, TableRow } from "@shared/ui/table";
import Link from "next/link";

import { AmountChart } from "./amount-chart";
import { maybeMoney } from "./report-presentation";
import { useWorkspace } from "./workspace";
export function ForecastVisualization({ forecast }: { forecast: Forecast }) {
  const { base } = useWorkspace();
  const negative = forecast.months.filter(
    (m) => m.closing_balance !== null && cents(m.closing_balance) < BigInt(0),
  );
  return (
    <section className="space-y-6" aria-label="Valores mensais previstos">
      <h2 className="heading-md">Entradas, saídas e posição previstas</h2>
      <p>
        {negative.length
          ? "Meses com saldo previsto negativo: " +
            negative.map((m) => m.month).join(", ") +
            "."
          : "Nenhum mês com saldo negativo conhecido. Meses sem posição completa permanecem indisponíveis."}
      </p>
      <AmountChart
        title="Projeção dos fatos conhecidos — valores previstos"
        items={forecast.months.flatMap((m) => [
          {
            label: m.month + " — Entradas previstas",
            value: m.expected_inflows,
          },
          {
            label: m.month + " — Saídas previstas",
            value: m.expected_outflows,
          },
          {
            label: m.month + " — Fechamento previsto",
            value: m.closing_balance,
          },
        ])}
      />
      <DataTable
        caption="Projeção mensal — alternativa tabular com origens"
        headers={[
          "Período",
          "Abertura prevista (BRL)",
          "Entradas previstas (BRL)",
          "Saídas previstas (BRL)",
          "Fechamento previsto (BRL)",
          "Condição",
          "Origens",
        ]}
      >
        {forecast.months.map((m) => (
          <TableRow key={m.month}>
            <TableCell>
              {m.month}
              <p className="text-sm">
                {formatDate(m.from)} a {formatDate(m.through)}
              </p>
            </TableCell>
            <TableCell>{maybeMoney(m.opening_balance)}</TableCell>
            <TableCell>{maybeMoney(m.expected_inflows)}</TableCell>
            <TableCell>{maybeMoney(m.expected_outflows)}</TableCell>
            <TableCell>{maybeMoney(m.closing_balance)}</TableCell>
            <TableCell>
              {m.closing_balance === null
                ? "Posição incompleta"
                : cents(m.closing_balance) < BigInt(0)
                  ? "Saldo previsto negativo"
                  : "Saldo previsto não negativo"}
            </TableCell>
            <TableCell>
              <Link
                className="underline"
                href={base + "/forecast?month=" + m.month}
              >
                Detalhar {m.month}
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </DataTable>
    </section>
  );
}
