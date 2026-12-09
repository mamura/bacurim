# WEB-M4 a WEB-M8 — MVP e release

Candidato: **0.8.0-rc.1**. API HTTP /api/v1, contrato de integração fixado em bacurim-api 4c4358e (API-M4 a API-M8). Componentes locais em shared/ui; não há dependência de bacurim-ui nem restauração das suítes antigas.

## Entregas e rotas

- #136: parcelas e recorrências — [contratos e limites](web-m4-future.md).
- #137: importação assistida — [revisão e confirmação](web-m5-import.md).
- #139: resultado e caixa — [composição e qualidade](web-m6-reporting.md).
- #141: projeção de 12 meses — [origens e atualização](web-m7-forecast.md).
- #143: onboarding, acessibilidade, regressão e preparação de release.

Dentro de /app/organizations/{organizationId}/financial: setup, installments/{scheduleId}, recurrences, recurrences/{ruleId}, imports, imports/{batchId}, reports/result, reports/cash e forecast. A navegação e o hub financeiro expõem os pontos de entrada. Todos os dados e comandos usam o contexto empresarial autorizado e as permissões existentes.

O onboarding retoma contas, aberturas, categorias e eventos persistidos. Nenhuma etapa cria catálogo, saldo ou lançamento silenciosamente. Viewer consulta; owner/admin/member configuram quando autorizados pela API.

## Verificação

Node 24; dependências travadas no package-lock.json:

```sh
npm ci
npm run check
npx tsc --project tests/tsconfig.json
npm run lifecycle:up
npx playwright install chromium
npm run test:lifecycle
npm run lifecycle:down
```

36 cenários aprovados localmente, inclusive contra a saída standalone de produção: sessão/login, onboarding retomável, cadastros/realizações, resposta perdida e replay, concorrência/conflito, parcelas protegidas, recorrências/corte/término, CSV/XLSX, duplicatas/correção, competência versus caixa, transferência, forecast e troca de empresa com resposta atrasada.

Axe, teclado, foco e largura foram verificados em 390/768/1440px. Gráficos têm alternativa tabular com os mesmos valores; erros/estados não dependem de cor. Os testes financeiros mantêm decimais exatos e não tratam null como zero. Avaliação automatizada e revisão visual não equivalem a homologação completa com todas as tecnologias assistivas.

Quality verifica formato, lint, arquitetura, tipos e build. Financial MVP fixa a API e executa as 36 verificações com PG/Redis descartáveis e navegador contra standalone. Web release artifact constrói a imagem e confere runtime sem privilégios, /health, assets e ausência de segredos/testes. Nenhum workflow publica imagem ou faz deploy produtivo.

## Artefato e configuração

[Dockerfile](../deploy/Dockerfile) usa base Node fixada por digest e output standalone. A imagem contém somente runtime, assets, fontes e verificação de configuração. Não inclui .env, .git, testes, fixtures ou seeder. Roda como node, com filesystem somente leitura e apenas /tmp e cache como tmpfs. O proxy termina TLS.

NEXT_PUBLIC_API_ORIGIN é público e fica embutido no build. Não colocar credenciais em NEXT_PUBLIC_*. Para trocar a origem da API, gerar e validar novo artefato. O runtime recusa divergência entre a origem embutida e a variável pública. APP_URL usa HTTPS; API_BASE_URL é o endereço privado do backend, sem segredos no browser. API_MOCKS_ENABLED não pode ser true.

```sh
docker build -f deploy/Dockerfile --build-arg NEXT_PUBLIC_API_ORIGIN=https://api.exemplo --build-arg RELEASE_VERSION=0.8.0-rc.1 --build-arg SOURCE_REVISION=REVISAO -t bacurim-web:0.8.0-rc.1 .
docker image inspect bacurim-web:0.8.0-rc.1 --format '{{.Id}}'
```

Promover pelo ID/digest registrado, sem reconstruir uma tag já aprovada. /health retorna somente status e versão, sem dados da API. Health web não substitui readiness da API. Validar origem pública, CORS, Sanctum e domínio/cookies Secure na infraestrutura de destino.

## Ensaio de staging e rollback

O ensaio [deploy/rehearse.py](../deploy/rehearse.py) foi executado em ambiente Docker próprio bacurim-web-release, subnet 10.89.77.0/24 e TLS apenas em 127.0.0.1:9443. Não modifica Traefik, hosts, compose, banco de desenvolvimento ou a homologação existente da API.

Pré-requisito: imagem API-M8 compatível, fornecida por --api-image; por padrão usa bacurim-api:0.8.0-rc.1 já construída a partir do Dockerfile da API.

```sh
python3 deploy/rehearse.py --api-image bacurim-api:0.8.0-rc.1
```

O script cria estado /tmp/bacurim-web-stage-* privado, certificado local SAN e segredos sintéticos. O seeder exige staging, URL e banco exatos; não integra a imagem web. Migra somente o banco novo do ensaio. Lotes de importação, eventos e aberturas sintéticos são criados por sessão/CSRF real.

A evidência [release-evidence.json](../deploy/release-evidence.json) registra revisões, IDs de imagem, TLS validado por certificado (sem --insecure), sessão Secure, readiness da API, rotas/assets, relatórios, forecast e fingerprints. O ensaio promove candidato, retorna à aplicação compatível WEB-M7 e promove novamente sem alterar fatos financeiros.

A versão anterior recebe apenas o mesmo empacotamento/health de release, explicitado no manifesto; seu código de aplicação é o commit WEB-M7 registrado. O rollback preserva contratos e origens novas da API. Não usar um frontend anterior às origens import/recurrence para interpretar dados já gravados sem validar compatibilidade.

O script recusa reutilizar instalação existente, não remove bancos do usuário e encerra somente o próprio projeto descartável ao concluir. Um erro mantém estado privado para diagnóstico. Não imprimir arquivos runtime.env/cookies/logs privados; contêm somente credenciais e dados sintéticos do ensaio.

Rollback operacional: interromper novas sessões/escritas na borda conforme o incidente, selecionar o ID anterior compatível, recriar somente o serviço web e verificar health/versão, login/CSRF, organização, assets e leituras financeiras. O deploy web não executa rollback de schema. Se a API/schema mudou, seguir o procedimento de recuperação dela e reconciliar antes de reabrir escritas.

## Critérios e responsáveis

Responsável pela promoção produtiva: mantenedor mamura. Execução automatizada local: Codex neste chat. Escopo desta entrega: implementação, CI e homologação local isolada. Domínio/certificado produtivo, registry, infraestrutura e aprovação de produção não foram presumidos.

- [x] Cinco entregas e respectivas sub-issues implementadas e versionadas na master.
- [x] Contratos reais de API-M4/M5/M6/M7, origens e qualidade preservados.
- [x] Formato, lint, arquitetura, tipos e build aprovados.
- [x] Regressão de 36 cenários e acessibilidade responsiva aprovadas localmente.
- [x] Artefato sem segredos/testes, processo sem privilégios e configuração validada.
- [x] Staging isolado com TLS, sessão/CSRF, assets e leituras integradas.
- [x] Rollback/re-promoção preservam fingerprints dos fatos.
- [x] Auditoria de dependências de runtime sem vulnerabilidades.
- [ ] Promoção em produção: depende da infraestrutura e decisão do mantenedor; não faz parte do ensaio local.

Go para publicação: CI no head aprovado, imagem conferida pelo ID, API compatível pronta, origem/TLS/cookies verificados e smoke/fingerprints aprovados. No-go: falha de sessão/tenant, diferença monetária, assets ausentes, readiness/CI reprovado ou revisão de imagem divergente.

Após publicação: monitorar health da web, readiness/erros da API e recuperação de sessão; conferir organização, indicadores e projeção; verificar assets e guardar os IDs anterior/candidato. Reverter o web quando um critério crítico falhar, sem apagar ou reconstruir fatos.

## Limites conhecidos

O contrato de importação não lista lotes; retomada usa o link persistido. A API de regra não expõe histórico da regra nem campo separado de horizonte; a UI mostra versão, ocorrências persistidas e suas auditorias, sem inventar dados. Abertura ausente mantém saldo/projeção integral indisponível. Cobertura não verificada e fatos apenas conhecidos não são completude contábil nem conciliação bancária. Distribuição ao proprietário aparece como comparação explicativa da API, sem recomendação de remuneração.
