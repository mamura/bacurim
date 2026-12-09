export const importFields = [
  { name: "description", label: "Descrição", required: true },
  {
    name: "nature",
    label: "Natureza (income / cost / expense)",
    required: true,
  },
  { name: "amount", label: "Valor", required: true },
  { name: "competence_date", label: "Competência", required: true },
  { name: "due_date", label: "Vencimento", required: true },
  { name: "category_public_id", label: "Categoria", required: true },
  { name: "currency", label: "Moeda", required: false },
  {
    name: "account_public_id",
    label: "Conta para realização integral",
    required: false,
  },
  {
    name: "effective_date",
    label: "Data efetiva da realização",
    required: false,
  },
] as const;
export const importStatusLabels: Record<string, string> = {
  uploaded: "Arquivo recebido",
  mapped: "Mapeado",
  reviewed: "Revisado",
  partial: "Parcialmente confirmado",
  confirmed: "Confirmado",
  unmapped: "Sem mapeamento",
  ready: "Elegível",
  invalid: "Com erros",
};
