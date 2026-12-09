# WEB-M6 — indicadores e composição

Implementa #139, #147, #156, #160, #162 e #165 sobre API-M6.
O período civil é explícito e inclusivo. Resultado mostra receitas, custos, despesas, composição por categoria e comparação explicativa empresa/proprietário quando autorizada pela API. Caixa usa data efetiva, mantém transferências separadas e oferece posição por conta, inclusive inativa.

Todos os valores são strings retornadas pela API. Ausência vira “Indisponível”, não zero. Parte conhecida de saldo incompleto possui rótulo próprio. Qualidade/limitações são associadas aos indicadores por aria-describedby e preservam reference_date e observed_through.

Gráficos possuem tabela equivalente, rótulos textuais e escala visual calculada apenas por proporção inteira. As origens paginadas preservam período/filtros e retornam à composição no contexto empresarial autorizado. Eventos importados e recorrentes ligam à origem persistida disponível.

Testes com API real conciliam resultado economicamente equilibrado de 0.00, realização em outro período, transferências internas, saldo consolidado, ausência de registros, conta sem abertura, consulta viewer, navegação de retorno e WCAG/mobile. Não há recomendação contábil ou presunção de completude/caixa.
