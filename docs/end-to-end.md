# Integração de ponta a ponta

A suíte atual é tests/lifecycle. Consulte [execução e isolamento](testing.md) e [release do MVP](web-mvp-release.md). Usa API real fixada no workflow, PostgreSQL exclusivo bacurim_test, Redis e fixtures guardadas por ambiente. Não usa credenciais reais nem depende do antigo bacurim-ui.

npm run lifecycle:up inicia o projeto descartável bacurim-web-m3. O nome preserva continuidade operacional; a suíte já cobre M3 a M8. npm run test:lifecycle constrói e serve standalone na porta 3100 com API em 8011. npm run lifecycle:down remove somente esse ambiente.

Os cenários exercitam consultas e escritas reais, sessão/CSRF, empresa/papel, dinheiro exato, ações incertas/idempotência, parcelas/recorrências, importação, relatórios e projeção. Axe e teclado/foco são verificações automatizadas, com revisão visual complementar. Relatórios/traces ficam fora da imagem e do Git.
