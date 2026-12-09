import { ApiError } from "@shared/http";

const conflictMessages: Record<string, string> = {
  "report.future_period":
    "Este período é inteiramente futuro. Consulte a projeção financeira ou escolha um período já iniciado.",
  "import.concurrent_update":
    "O lote mudou durante a revisão. Recarregue para trabalhar sobre a versão atual.",
  "import.idempotency_conflict":
    "Esta chave já identifica outra decisão de importação. Confira o lote antes de uma nova operação.",
  "import.confirmed_row":
    "Esta linha já criou fatos financeiros e não pode ser reeditada ou remapeada.",
  "import.invalid_file":
    "Arquivo inválido. Use CSV UTF-8 ou XLSX com valores, sem fórmulas, de até 512 KiB e 1000 registros.",
  "import.mapping_required":
    "Salve o mapeamento e revise a prévia antes de confirmar.",
  "financial.installment_history":
    "Este evento já tem parcelamento ou histórico protegido. Recarregue e consulte as parcelas existentes.",
  "financial.recurrence_terminated":
    "A regra está encerrada e preserva as ocorrências anteriores.",

  "financial.balance_exceeded":
    "O valor excede o pendente atual. Recarregue o compromisso e revise o valor.",
  "financial.commitment_cancelled":
    "Este compromisso está cancelado e não aceita realizações.",
  "financial.account_inactive":
    "A conta está inativa. Recarregue e escolha uma conta ativa.",
  "financial.direction": "A operação não corresponde à direção do compromisso.",
  "financial.idempotency_conflict":
    "Esta chave já identifica outra operação. Recarregue e confira o histórico antes de uma nova decisão.",
  "financial.realizations_require_reversal":
    "Estorne explicitamente as realizações válidas antes de cancelar este evento.",

  "financial.concurrent_update":
    "Este registro foi alterado em outra sessão. Descarte as alterações e recarregue antes de editar novamente.",

  "financial.history_locked":
    "O histórico deste evento está protegido. Consulte os dados atuais antes de continuar.",

  "financial.category_inactive":
    "A categoria está inativa. Recarregue e selecione uma categoria ativa.",

  "financial.category_nature":
    "A natureza da categoria é incompatível com este registro.",

  "financial.category_cycle":
    "A categoria superior escolhida criaria uma referência circular.",

  "financial.category_in_use":
    "Esta categoria possui vínculos históricos e não permite esta mudança de natureza.",

  "financial.commitment_structure":
    "Este evento possui múltiplos compromissos. Os valores e vencimentos não podem ser redistribuídos nesta operação.",
};

export function financialError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "Não foi possível concluir a solicitação.";
  }

  if (error.code && Object.hasOwn(conflictMessages, error.code)) {
    return conflictMessages[error.code];
  }

  if (error.status === 409) {
    return "Os dados mudaram ou a alteração não é permitida. Recarregue o registro antes de editar novamente.";
  }

  if (error.status === 419) {
    return "A sessão de segurança precisa ser renovada. Recarregue a página e entre novamente se necessário.";
  }

  if (error.kind === "network" || error.kind === "timeout") {
    return "Não foi possível confirmar a operação. Consulte a listagem antes de tentar enviar novamente.";
  }

  return error.message;
}
