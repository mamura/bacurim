# WEB-M3 — ciclo financeiro

## Base revisada

O refactor do usuário 808670b internalizou os componentes em shared/ui e removeu a dependência de bacurim-ui. A rodada preserva essa arquitetura e não restaura as suítes antigas. A revisão inicial passou em formato, lint, arquitetura, TypeScript e build. A auditoria de contraste encontrou texto secundário abaixo de WCAG AA; o token foi escurecido preservando a paleta.

## Implementação

Issues #124–#135. Compromissos exibem original, válido, realizado, pendente, situação financeira e vencimento separados. Há recebimentos e pagamentos parciais/integrais, ajuste, cancelamento de compromisso/evento, estorno, histórico paginado, transferências com duas pernas, abertura explícita e saldos assinados por conta/consolidado. Eventos cancelados usam o estado explícito da API, não uma inferência a partir dos filhos.

A aplicação usa exclusivamente a API real. A integração de referência é bacurim-api fe42dbff4ff8a114c5cc1654f1ffc00b13a61f9c. São mantidas competência, rastreabilidade e política empresarial. Consultor global não ganha escrita sobre empresa em que é viewer. Respostas de contexto anterior são descartadas, inclusive após troca de empresa ou revogação.

Cada intenção de escrita tem chave UUID e payload congelado. Resultado incerto preserva os dois, inclusive ao reabrir o diálogo. Reenvio idêntico recupera a resposta; após confirmação, os dados são relidos. Conflitos exigem recarga e nova decisão. Não há atualização otimista de caixa ou retry automático com chave nova.

## Verificação reproduzível

Node 24, npm ci, Docker e Chromium:

```sh
npm run check
npx tsc --project tests/tsconfig.json
npm run lifecycle:up
npx playwright install chromium
npm run test:lifecycle
npm run lifecycle:down
```

A suíte nova é focada nos contratos e comportamentos financeiros, sem acoplamento ao pacote de UI removido. Banco PostgreSQL bacurim_test e Redis são exclusivos e descartáveis. Fixtures protegidas por APP_ENV, BACURIM_E2E, nome e host do banco. Não executar reset no ambiente de desenvolvimento ou produção. Infraestrutura de teste existente foi reaproveitada, não as suítes antigas.

O workflow Financial lifecycle fixa o SHA da API, executa navegador contra aplicação de produção e preserva relatório/traces por sete dias. Quality mantém formato, lint, arquitetura, tipos e build. Fixtures e credenciais sintéticas existem apenas em tests/lifecycle.

Validação local: 16 cenários aprovados; auditoria npm sem vulnerabilidades.

Cobertura: realização parcial/integral de receita e despesa; estorno e vínculos; ajuste/cancelamento com histórico; resposta perdida após commit e replay idêntico; conflito após alteração concorrente; transferência, abertura e saldos persistidos; filtros/paginação; papéis e UUIDs de outra empresa; resposta atrasada ao alternar empresa; WCAG automatizado, teclado, foco e largura em 390/768/1440px.

## Limites e operação local

O consolidado fica indisponível enquanto houver conta sem abertura confirmada, inclusive inativa; null não vira zero. Movimentos futuros são consultáveis mas só entram no saldo na referência empresarial. Referência vem da API, sem presumir UTC. Saldo não equivale a conciliação bancária.

Não há edição do ledger. Substituição é estorno seguido de nova realização explícita. Correção de transferência usa nova transferência. Parcelamentos e recorrências completos permanecem na WEB-M4. Verificação automatizada de acessibilidade não substitui avaliação humana de tecnologia assistiva.

As migrations API-M3 são aditivas e precisam estar aplicadas no ambiente local. Nenhuma abertura, realização ou fixture é criada automaticamente na base de desenvolvimento. Sem migrações destrutivas.
