# Verificações do frontend

A estrutura atual usa componentes locais em shared/ui. As suítes antigas acopladas a bacurim-ui foram removidas pelo refactor 808670b. Não há Vitest, jsdom ou React Testing Library na configuração atual.

A suíte focada em tests/lifecycle usa Playwright para contratos, aritmética exata, integração real e acessibilidade. O código da aplicação é usado diretamente nos contratos pertinentes; fluxos operam pelo navegador e verificam persistência na API. Fixtures são sintéticas, exclusivas do banco bacurim_test e protegidas por ambiente/host/nome.

```sh
npm run check
npx tsc --project tests/tsconfig.json
npm run lifecycle:up
npx playwright install chromium
npm run test:lifecycle
npm run lifecycle:down
```

São 37 cenários: autenticação/sessão, onboarding, permissões/empresas, cadastros/realizações, reenvio/conflito, parcelamento, recorrência, CSV/XLSX, relatórios, forecast e WCAG/teclado/foco/mobile. O servidor de teste usa a saída standalone de produção com assets copiados, sem reaproveitar servidor já aberto.

Relatórios e traces ficam em playwright-report/test-results, fora do Git e da imagem. Não imprimir cookies ou payloads de traces. Nenhum teste pode executar reset contra desenvolvimento/staging/produção. O ensaio de release usa outro projeto e seeder com guardas próprios, descrito em [WEB-MVP](web-mvp-release.md).
