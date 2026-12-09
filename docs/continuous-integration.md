# Integração contínua atual

Fluxo de desenvolvimento: master, commit/envio por sub-issue. As ações oficiais são fixadas por SHA, checkout sem credenciais persistidas e token contents:read. Os workflows executam push, pull_request e acionamento manual; não publicam imagens nem fazem deploy produtivo.

- [CI / Quality](../.github/workflows/ci.yml): npm ci, formato, lint, arquitetura, tipos e build Next.js.
- [Financial MVP](../.github/workflows/lifecycle.yml): API-M4 a M8 fixada em commit, PG/Redis descartáveis, tipos dos testes, Chromium e 37 cenários reais/acessíveis contra standalone. Preserva relatório por sete dias e remove seu ambiente.
- [Web release artifact](../.github/workflows/artifact.yml): imagem Node por digest, configuração de runtime, processo sem privilégios, health/rota/assets e ausência de segredos/testes. Preserva ID de imagem e health.

Node 24 vem de .nvmrc, dependências de package-lock.json. Não há pacote bacurim-ui nem Vitest no pipeline atual. Componentes e tokens são locais. Falhas interrompem o job; execuções substituídas da mesma ref podem ser canceladas.

Aprovação de release requer todos os workflows no head, não apenas resultado de commit anterior. [Checklist e ensaio](web-mvp-release.md) explicam promoção por ID, API compatível, TLS, sessão e rollback.
