# 49 — Education compartilhado e recuperação da integração — 08/12/2026

## Continuidade

O incremento anterior foi salvo no commit 84dd670 e enviado a hosting/render-pilot.
A identidade Git foi obtida do perfil autenticado do GitHub e configurada somente
neste repositório. O push foi confirmado por git ls-remote. main permanece a base.

## Componentes compartilhados

- education-shell.jsx oferece estrutura, navegação com links e visão inicial
  para professor e aluno. Demonstração e telas conectadas reutilizam os componentes.
- education-review.jsx concentra fila, busca de aluno, filtro de publicação,
  navegação entre entregas, código/referência de projeto, rubrica, comentários por
  critério, feedback privado e publicação. O modo conectado usa os handlers da API
  existentes. O modo demonstrativo adapta o mesmo contrato para estado em memória.
- education-classroom.jsx oferece lista pesquisável de alunos. Conectado apresenta
  os IDs efetivamente retornados pelo servidor. A prévia usa nomes fictícios.
- education-student.jsx organiza pendências, turmas, prazos, atividades e acesso ao
  workspace real. Os dados dependem do vínculo e da turma selecionada.
- education-demo-data.js isola os exemplos sintéticos. Duas entregas de exercício
  permitem explorar a revisão sequencial. Nenhuma falha de API injeta esses exemplos.
- StudentWork compartilha um layout de enunciado e solução em duas colunas no desktop,
  com empilhamento em telas menores. Monaco/texto, projetos e feedback seguem os
  componentes existentes.
- Favicon SVG deriva do path da marca original em ui.jsx.

Os serviços reais permanecem em education-api.js. Não foram criados endpoints,
novas migrations, dependências de UI ou mudanças de regras do backend.
O painel conectado mostra somente informações que possui. A fila é por atividade.
A contagem global entre turmas continua uma proposta do backlog do documento 48.

## Ambiente

Configuração pública local em apps/web-vite/.env.local, ignorado pelo Git

- VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY obtidos do conector autorizado.
- VITE_API_BASE_URL usa /api/v1.
- VITE_AUTH_FIXTURE_MODE=false para autenticação Supabase hospedada.
- PI_API_PROXY_TARGET aponta ao Render existente.

vite.config.js agora lê PI_API_PROXY_TARGET também do arquivo de ambiente local.
Isso evita depender de uma variável exportada manualmente no terminal.
public-config.example contém as opções portáveis sem credenciais reais.

.env na raiz contém a configuração local NestJS, issuer/JWKS/audience Supabase,
origem localhost:5173, versões vigentes de termos/privacidade, gates competitivos
desligados, autorização explícita de banco remoto de desenvolvimento e certificado
supabase-ca.crt. DATABASE_URL usa a URI Session pooler exata fornecida pelo operador.
O arquivo é ignorado. O caminho do certificado é relativo ao cwd apps/api do comando
pnpm dev:api. Nenhuma sessão de autenticação foi copiada de outra máquina.

No Render foram atualizados DATABASE_URL, SUPABASE_AUTH_ISSUER e SUPABASE_JWKS_URL
por merge. Os outros valores do serviço foram preservados. A atualização iniciou
apenas o deploy do piloto Free existente, sem criar recursos.

A senha temporária do banco deve ser rotacionada após a validação, com atualização
coordenada de DATABASE_URL local e no Render. A chave publishable é configuração
pública. Senhas de contas sintéticas, caso fornecidas para os testes, devem ficar
somente no .env ignorado e ser rotacionadas/removidas após o uso.

## Banco e verificação

A conexão local ao Session pooler retornou SELECT 1 com TLS e rejectUnauthorized=true,
usando o certificado existente. O schema devleague tem 36 tabelas, 16 migrations
registradas e uma organização Education. A contagem inicial de zero tabelas foi
feita somente em public e não representava ausência de schema. Nenhuma migration
foi executada e nenhum registro foi alterado nessa investigação.

Supabase Auth respondeu HTTP 200 em settings e JWKS, com uma chave de assinatura.
O formulário real recusou um login sintético inválido, como esperado. Isso valida
o caminho de falha real, sem comprovar uma sessão autenticada positiva.

## Evidência de frontend

- Lint de src e vite.config.js aprovado.
- 12 testes de frontend aprovados, sem falhas ou skips.
- Build Vite aprovado, com avisos de chunks grandes do bundle e Monaco.
- pi-education-product-smoke.mjs valida a demonstração, incluindo duas revisões,
  busca, filtro, publicação, exercício/projeto, Monaco, rascunho e teclado.
- pi-education-contract-smoke.mjs valida professor e aluno pelas entradas reais
  da aplicação com sessão e respostas HTTP sintéticas isoladas no Playwright.
  Valida os contratos de apresentação, seleção de aluno, detalhes da turma,
  histórico/refresh de rota e responsividade em 1440/768/320 px. Não usa o banco
  hospedado e não comprova persistência nem autenticação positiva no Supabase.
- A comunicação real Vite → Render foi testada por health, readiness e me sem token.

Capturas completas e report.json ficam em output/playwright/education-product.
Capturas representativas também são versionadas em docs/assets/education para
consulta em outra máquina. Os arquivos connected-contract-* mostram dados simulados.

## Pendências de produto e integração

A API atual retorna matrícula por ID. Nomes de alunos exigem contrato autorizado,
sem inferência por consulta indiscriminada ao provedor de autenticação.
Convites e fila agregada seguem propostos no documento 48.
As telas mantêm partes específicas de cada modo, como organização, autenticação,
criação de turma e seleção de perfil fictício. O shell, autoria, revisão e workspace
já são compartilhados. Uma camada única de controlador pode ser avaliada depois
que a jornada hospedada com duas contas sintéticas tiver evidência positiva.

Safari, Firefox e leitor de tela permanecem sem execução nesta sessão.
## Resultado da recuperação hospedada

Deploy dep-dcc5ut5g1s2s73fkc8ng ficou live usando o backend do commit 84dd670.
Após a atualização da URI Session pooler, health e readiness retornaram HTTP 200,
tanto diretamente no Render quanto pelo proxy localhost:5173. /me sem token retornou
401 nos dois caminhos. A conexão direta anterior era o bloqueio observado; a
substituição pela Session pooler resolveu a prontidão mantendo verificação TLS.

Nenhuma migration ou dado hospedado foi alterado. Consultas limitaram-se a SELECT 1
e metadados de schema/contagens. A validação completa de login válido, isolamento
entre usuários e persistência após recarga no ambiente hospedado aguarda credenciais
de contas adultas sintéticas, solicitadas ao operador. Os testes HTTP simulados
continuam identificados como simulação.

A configuração de APP_ORIGIN e dos gates do Render existente foi preservada.
O serviço permanece Free e com auto-deploy desligado. As alterações no código de
frontend são publicadas na branch de desenvolvimento para portabilidade.
