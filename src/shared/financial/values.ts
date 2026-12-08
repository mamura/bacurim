// Money is never converted to Number, including formatting above MAX_SAFE_INTEGER.
export function parseMoney(input: string): string | null {
  const value = input.trim().replace(",", ".");
  if (!/^(0|[1-9][0-9]{0,15})(\.[0-9]{1,2})?$/.test(value)) return null;
  const [whole, decimal = ""] = value.split(".");
  const normalized = whole + "." + decimal.padEnd(2, "0");
  return BigInt(whole + decimal.padEnd(2, "0")) > BigInt(0) ? normalized : null;
}
export function formatMoney(value: string): string {
  if (!/^-?(0|[1-9][0-9]*)\.[0-9]{2}$/.test(value)) return "Valor indisponível";
  const [whole, decimal] = value.split(".");
  return "R$ " + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + decimal;
}
export function validCivilDate(value: string): boolean {
  if (!/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export function formatDate(value: string): string {
  return validCivilDate(value)
    ? value.slice(8) + "/" + value.slice(5, 7) + "/" + value.slice(0, 4)
    : "Data indisponível";
}
export const natureLabels = {
  income: "Receita",
  cost: "Custo",
  expense: "Despesa",
} as const;
export const accountTypeLabels = {
  bank: "Bancária",
  digital: "Digital",
  cash: "Caixa",
  other: "Outra",
} as const;

export const commitmentStatusLabels = {
  pending: "Pendente",
  partially_realized: "Parcialmente realizado",
  realized: "Quitado",
  cancelled: "Cancelado",
} as const;
