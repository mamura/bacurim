# Financial Management — WEB-M2

## Arquitetura (#83)

A feature financial-management concentra contas, categorias, eventos e compromissos em componentes separados. Páginas App Router compõem a entrada pública da feature. Contratos, dinheiro, datas e serviços ficam em shared/financial para reutilização sem dependências entre features.

As consultas utilizam OrganizationRequestScope e sessão Sanctum existentes. Estado é local à organização/revisão, descartado na troca, revogação ou logout; não há persistência financeira no navegador. Cada mutação confirma a resposta antes de invalidar a consulta. PATCH usa version; conflito exige recarga explícita.

Reutilizar Button, Input, Card e Table do Bacurim UI. Formulários e filtros preservam semântica nativa e labels. Natureza econômica (income/cost/expense), competência, compromisso (receivable/payable) e vencimento são dimensões separadas. Não existem saldos inferidos nem operações de realização nesta milestone.

Fonte do contrato: bacurim-api/docs/financial-core.md e recursos/requests HTTP da API-M2. BRL decimal em string, datas civis sem timezone. API continua autoridade de integridade e autorização.

## Contratos e isolamento (#88)

Serviços usam somente rotas reais API-M2, validam envelopes e recursos, e não seguem URLs retornadas pela API como contexto de autorização. Paginação é reconstruída com parâmetros validados. Mutações não têm retry automático, dinheiro permanece string, PATCH carrega a versão lida. Catálogo não é duplicado: a inicialização explícita instala somente as raízes aprovadas no backend. Testes cobrem precisão, calendário, escopo, versionamento e respostas obsoletas.

## Contas (#90–#95)

A página /financial/accounts consulta tipos e estados com paginação real. Criação e edição usam nome/tipo; ativação é PATCH com versão e confirmação em diálogo. Edição busca snapshot individual atualizado. Falhas preservam o formulário; conflitos e resultado incerto bloqueiam reenvio até descarte/recarga explícitos. Viewer consulta sem ações de escrita. Não há saldo fictício, exclusão nem movimentação. Dados/formulários são desmontados junto do escopo empresarial.

## Categorias (#97–#102)

A consulta percorre todas as páginas status=all antes de representar os caminhos hierárquicos. Natureza/estado podem ser filtrados sem perder os ancestrais. Pais permitidos são ativos, da mesma natureza, excluindo a categoria e toda sua descendência. Renomear preserva UUID; campos inalterados de pai/natureza são omitidos para manter referências históricas inativas. A API valida novamente ciclos, natureza e utilização histórica. Não há exclusão ou mesclagem. Inicialização do catálogo é ação explícita em organização vazia, sem lista padrão independente no frontend.

## Registro econômico — UX (#104)

Uma única submissão cria evento e compromisso inicial atomicamente no backend. Formulário separa descrição, natureza, valor BRL, categoria ativa, data de competência e vencimento. Nenhuma data deriva automaticamente da outra. Sem seleção de conta ou indicação de realizado. Edição usa editable/version; natureza é imutável, e múltiplos compromissos permitem somente descrição/competência/classificação sem redistribuição. Referência antiga a categoria inativa permanece visível e é omitida do PATCH quando inalterada.

## Integração dos formulários (#108)

Criação envia POST /economic-events com um commitment na mesma operação. Nunca encadeia uma segunda escrita ou tenta novamente automaticamente após timeout. Edição lê snapshot individual, envia PATCH/version e omite natureza/autoria/origem/organização. Mudanças de competência não alteram vencimento. Erros de integridade recebem mensagens próprias; 409 bloqueia nova submissão até descarte e recarga. Revogação/sessão usam os mecanismos compartilhados; o escopo fecha requisições pendentes e desmonta o estado privado.

## Consultas e rastreabilidade (#111–#116)

Rotas sob /app/organizations/{UUID}/financial: accounts, categories, events, events/new, events/{UUID}, events/{UUID}/edit, receivables, payables e commitments/{UUID}. Filtros de eventos e compromissos permanecem na URL; paginação/ordenação usam contratos reais. Cada listagem fixa a direção receivable/payable sem permitir inversão por parâmetro. Detalhes mantêm links empresariais e mostram competência separada de vencimento. O valor econômico aparece uma vez; compromissos mostram esperado/pendente da API, sem soma ou saldo de conta inferido. Origem dos compromissos é consultada por UUID para distinguir custo/despesa, com no máximo uma página por consulta (padrão 20); avaliar endpoint expandido na evolução antes de aumentar o volume. WEB-M3 deverá implementar realizações e saldos rastreáveis.
