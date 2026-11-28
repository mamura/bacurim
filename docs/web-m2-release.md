# WEB-M2 — Financial Management

Entrega de 28/11/2026 no repositório mamura/bacurim, branch master.

## Escopo

| Issue | Entrega                                                        | Sub-issues |
| ----- | -------------------------------------------------------------- | ---------- |
| #82   | Contratos, precisão, serviços e isolamento                     | #83–#88    |
| #89   | Contas: consulta, cadastro, edição e ativação                  | #90–#95    |
| #96   | Categorias: estrutura inicial, hierarquia e histórico          | #97–#102   |
| #103  | Receitas, custos e despesas com compromisso inicial            | #104–#109  |
| #110  | Consultas econômicas, contas a receber/pagar e rastreabilidade | #111–#116  |
| #117  | Integração real, permissões, acessibilidade e qualidade        | #118–#123  |

## Uso

Entre em /login e escolha a empresa. A navegação Financeiro abre contas, categorias, eventos e compromissos. Inicialize explicitamente as categorias aprovadas, caso necessário, e personalize a classificação. Cadastre receita, custo ou despesa informando competência e vencimento independentes. A API cria o evento e o compromisso na mesma transação.

Contas e categorias podem ser desativadas sem exclusão histórica. A edição usa a versão atual do recurso; conflito mantém o preenchimento e exige descarte/recarga. Se o resultado do envio for incerto, consulte os registros antes de reenviar. Viewer tem somente consulta; responsável, administrador e membro seguem as capacidades reais da API. O perfil consultor mantém o papel próprio de cada empresa.

## Validação automatizada

Vitest cobre contratos, dinheiro, calendário, formulários, estados assíncronos, escopo e permissões. Playwright exercita produção Next.js contra Laravel real com PostgreSQL e Redis descartáveis, sem gravação em dados de desenvolvimento. O backend de referência do CI está fixado em db625e576b26c675299f06a0c9fb0fe406631d59.

A integração cobre contas/categorias completas, três naturezas econômicas, valores acima do inteiro seguro, conflitos entre sessões, categorias históricas inativas, múltiplos compromissos, filtros, ordenação, paginação, permissões, revogação e logout. Fixtures especiais de múltiplos compromissos e histórico protegido são restritas ao banco descartável, nunca funcionalidades de produção.

Axe verifica WCAG A/AA nas telas financeiras em desktop/celular; o cenário de tablet verifica formulário, foco de erros, confirmação por teclado e devolução de foco. CI executa formatação, lint, arquitetura, tipos, testes, build e E2E.

## Limites e WEB-M3

BRL, duas casas decimais, valor monetário em string e data civil sem conversão de fuso. O backend continua autoridade das regras financeiras e da autorização. A condição temporal usa a referência UTC enviada pela API.

Não há pagamento, recebimento, realização parcial, transferência, estorno, recorrência, parcelamento ou saldo de caixa calculado. Essas operações pertencem à WEB-M3. Os compromissos pendentes não alteram contas. O valor econômico não é somado novamente por cada compromisso.

A consulta de compromissos recupera a origem por UUID para mostrar descrição/natureza; validar desempenho em volumes maiores antes de ampliar páginas. A árvore de categorias carrega todas as páginas para preservar ancestrais. Não há cache financeiro persistente no navegador. Limitações e decisões estão em [Financial Management](financial-management.md).

A entrega atualiza Next.js e eslint-config-next para 16.4.6, correção compatível dos avisos da versão anterior. npm audit --omit=dev não apresenta vulnerabilidades de produção. Avisos moderados transitivos do ferramental de desenvolvimento seguem a restrição de peers documentada em testing.md.
