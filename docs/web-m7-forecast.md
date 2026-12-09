# WEB-M7 — projeção financeira

Implementa #141, #144, #151, #155, #159 e #163 sobre API-M7.
Referência e 12 períodos são devolvidos pela API; o contrato não aceita referência arbitrária. O primeiro mês começa no dia empresarial de referência e o último encerra o horizonte móvel. A interface não recalcula valores autoritativos.

Abertura completa e parte conhecida são diferentes. Gráfico e tabela mostram entradas/saídas/fechamento previstos, valores negativos em texto e null como indisponível. Composição mensal pagina origens commitment/recurrence_preview/posted_movement, preserva mês e permite retornar à leitura após consultar a origem.

Vencidos ainda pendentes entram no primeiro mês sem modificar o vencimento real; parcialmente realizados usam somente o pendente válido. Caixa futuro já registrado aparece uma vez no mês efetivo. Qualidade vem da API, com cobertura limitada a fatos conhecidos.

A leitura ocorre ao entrar/retornar ao módulo, atualizar explicitamente ou recuperar foco/visibilidade. Não existe cache financeiro persistente. Requests do contexto anterior são abortados e resultados fora de ordem descartados pelo store compartilhado.

Testes reais conciliam 12 meses/virada do ano, abertura, recebimento parcial, movimento futuro, cancelamento, inexistência de base, consulta de empresas/papéis distintos, tabela de origens e WCAG/mobile. A API continua responsável por materializar recorrências e limitar origens; a consulta frontend não grava fatos.
