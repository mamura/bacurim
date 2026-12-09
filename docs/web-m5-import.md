# WEB-M5 — importação assistida

Implementa #137, #140, #145, #148, #150 e #152 sobre API-M5.
CSV UTF-8 e primeira folha XLSX até 512 KiB/1000 linhas/64 colunas. Upload multipart preserva CSRF, contexto empresarial, limites e chave de intenção; progresso é indeterminado porque fetch não informa bytes enviados.

O lote persistido possui URL própria. Mapeamento inclui coluna ou padrão, formato de data/valor e associação de rótulos a categorias/contas autorizadas. A prévia consulta até 10 páginas de 100 linhas, valida a versão ao final e pagina/filtra o lote completo na interface. Correções usam PATCH com versão do lote. Conta e data efetiva juntas solicitam realização integral apenas na confirmação.

Nenhuma escrita financeira ocorre durante revisão. Duplicatas exigem autorização por linha. A confirmação apresenta quantidades, valor candidato e realização solicitada; o resumo persistido distingue confirmadas e pendências e mantém links para cada evento. Reenvio de upload ou confirmação incertos mantém arquivo/payload e chave. A API continua sendo autoridade para referências, diagnóstico e fatos.

Testes reais: CSV com erro corrigido e duplicata autorizada, confirmação com resposta perdida e replay sem duplicação, duas empresas, arquivo vazio/excessivo, acessibilidade mobile, XLSX com upload incerto e rejeição de fórmula. Arquivos XLSX de teste são fixtures sintéticas mínimas, sem dados do usuário.

Limites do contrato: não existe listagem de lotes. A retomada usa o link persistido do lote, sem armazenar conteúdo financeiro no navegador. Arquivo original não é retido pela API.
