# WEB-M3 — contratos e revisão inicial

A base é o refactor 808670b: componentes locais em shared/ui, sem bacurim-ui e sem restauração das suítes antigas. A verificação inicial de formato, lint, arquitetura, TypeScript e build passou.

A API de referência é fe42dbf, docs/financial-lifecycle.md. SCR-011/012: compromissos; SCR-014: realização; SCR-018: transferência e saldo; SCR-020/021: ajustes, cancelamento e estorno. As operações usam sessão/CSRF e OrganizationRequestScope; owner/admin/member escrevem, viewer consulta.

Valores são strings decimais BRL e comparação em centavos BigInt. Datas civis independentes: competência, vencimento, efetiva e referência empresarial. Saldo indisponível não equivale a zero. Situação financeira e temporal são independentes.

Cada intenção de escrita usa UUID Idempotency-Key e payload congelado. Resposta incerta permite repetir exatamente a intenção, sem gerar chave nova. Conflito exige leitura atual e nova decisão. Não há retry automático ou atualização otimista de caixa. Replay pode retornar snapshot antigo; recarregar consultas após confirmação.

Ajustes preservam original e realizado; cancelamento elimina apenas expectativa. Estorno preserva original e registra movimento oposto. Substituição exige estorno seguido de nova realização. Transferências preservam consolidado e não geram resultado econômico.
