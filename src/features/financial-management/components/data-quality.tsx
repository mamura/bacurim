import type { Quality } from "@shared/financial/planning";
const reasonLabels: Record<string, string> = {
  no_economic_records:
    "Não há eventos econômicos válidos no recorte. Ausência de dados não foi convertida em resultado zero.",
  no_accounts:
    "Não há contas financeiras para estabelecer uma posição de caixa.",
  missing_opening_position:
    "Uma ou mais contas não possuem abertura conhecida para esta posição. O saldo integral fica indisponível e a parte conhecida é identificada separadamente.",
  period_not_finished:
    "O período ainda não terminou. A leitura realizada observa somente até a referência empresarial.",
  unmaterialized_recurrence:
    "Há prévias de recorrência ainda não materializadas. São expectativas, sem criação automática de fatos nesta consulta.",
  future_posted_cash_included:
    "Movimentos já registrados com data futura entram uma única vez no mês efetivo.",
  overdue_included_in_first_month:
    "Saldos vencidos ainda pendentes foram incluídos no primeiro mês, sem certeza de recebimento.",
};
export function DataQuality({
  quality,
  label,
  id,
}: {
  quality: Quality;
  label: string;
  id: string;
}) {
  return (
    <aside
      id={id}
      aria-label={"Qualidade de " + label}
      className="rounded border border-border bg-surface p-4 space-y-2"
    >
      <h2 className="font-semibold">Qualidade de {label}</h2>
      <p>
        {quality.availability === "no_data"
          ? "Sem dados suficientes para este indicador."
          : quality.availability === "partial"
            ? "Leitura parcial: confira as limitações antes de interpretar o total."
            : quality.availability === "available"
              ? "Leitura disponível sobre os registros conhecidos."
              : "Leitura derivada dos fatos conhecidos."}
      </p>
      <p>
        {quality.coverage === "not_verified"
          ? "A completude da base não foi verificada."
          : "A cobertura inclui somente os registros conhecidos, sem presumir fatos ausentes."}
      </p>
      {quality.source_count !== undefined && (
        <p>Origens consideradas: {quality.source_count}.</p>
      )}
      {quality.reasons.length > 0 && (
        <ul className="list-disc pl-5 space-y-1">
          {quality.reasons.map((reason) => (
            <li key={reason}>
              {reasonLabels[reason] ??
                "Limitação informada pela API: " + reason}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
