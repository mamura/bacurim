# WEB-M4 — compromissos futuros

Implementa #136, #138, #142, #146, #154 e #158 sobre API-M4.
A configuração parte do detalhe de um evento elegível. A distribuição usa centavos BigInt, resto na última parcela e dia âncora mensal, com revisão individual antes de confirmar. O plano persistido possui URL própria e consulta cada compromisso autorizado; parcelas com realização histórica ficam protegidas.

Recorrências têm lista e detalhe próprios, frequência/intervalo, início, categoria/natureza e deslocamento de vencimento explícitos. O detalhe mostra somente as ocorrências devolvidas pela API e seu intervalo efetivamente materializado. O contrato de leitura da regra não contém um campo separado de horizonte; a interface explica a janela empresarial de 12 meses sem inventar datas materializadas.

Alteração individual usa o evento da ocorrência. Alteração por corte e término têm confirmações distintas; o término preserva todas as ocorrências existentes. O contrato não expõe endpoint de histórico da regra; as auditorias financeiras permanecem nos eventos e compromissos vinculados. Nenhuma cache financeira persistente foi acrescentada.

Os testes reais verificam arredondamento, mês bissexto, plano/realização/ajuste protegido, criação e alteração de recorrência, encerramento, viewer e UUID de outra empresa. A suíte geral de isolamento e acessibilidade continua aplicável aos componentes compartilhados. A referência da API está fixada no workflow de integração.
