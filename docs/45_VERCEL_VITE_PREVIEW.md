# 45 — Hospedagem Vite + API na Vercel

08/12/2026. Solicitação do usuário: configurar hospedagem e substituir o preset
Next.js pelo frontend atual. Trabalho preservado em bridge/task-5; main/original
não alterados. Sem commit/push, merge ou migration. Supabase existente continua
com Auth e schema privado devleague; não existe preset Next.js a trocar no banco.

## Arquitetura configurada

Projeto existente `dev-league-web`, ID `prj_WvJo0WgHA3OxqyBsQlvvjeNZirI9`, equipe
`otavio-moury-s-projects`. Preset remoto alterado de nextjs para services, raiz do
repositório, Node 24. O modelo Services está em beta em todos os planos, conforme
[documentação oficial](https://vercel.com/docs/services). Sem upgrade de plano,
serviço pago novo, domínio comprado ou máquina turbo.

- frontend: apps/web-vite, JavaScript/React/Vite, saída dist, fontes Switzer locais;
- backend: apps/api, NestJS existente; o builder reconhece `src/main.ts` como entrypoint;
- /api/* roteia para API com prefixo original /api/v1; demais rotas para Vite;
- SPA possui fallback index.html para /education, /developers e rotas diretas;
- PilotHttpModule usa os controllers/services existentes de Health, Users,
  Education e Talent. Não instancia timers, Redis, workers, Socket.IO ou judge;
- AppModule local permanece intacto, preservando capacidades legadas;
- backend verifica TLS com a CA pública original; nenhuma desativação de SSL;
- guards JWT, elegibilidade 18+, vínculos e autorização por recurso mantidos.

Entrada hospedada exige VERCEL=1, VERCEL_ENV=preview e
DEVLEAGUE_HOSTED_PILOT=true. Gates competitivos devem ser explicitamente false.
Somente o Supabase de desenvolvimento pfyhseakxuhbcskauuii é aceito, em modo
session/direct. O gate de produção de Education continua recusando produção;
a exceção é limitada ao preview explicitamente autorizado, com seis testes.
A proteção SSO existente do projeto foi preservada. Não se publicou produção.

## Variáveis e segurança do envio

Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY são públicas por
natureza; VITE_API_BASE_URL=/api/v1 e VITE_AUTH_FIXTURE_MODE=false. Não há service
role no navegador. DATABASE_URL é segredo do servidor, somente no ambiente preview.
Termos/privacidade e flags do backend preservam os valores locais do piloto.
Nenhum valor privado é incluído neste relatório, bundle, argumento de processo
ou log. CLI recebe o segredo por stdin.

A revisão automática inicialmente recusou a transferência de DATABASE_URL por
falta de consentimento específico. O usuário então autorizou explicitamente esse
segredo no preview do projeto indicado. Só após essa resposta a configuração foi
retomada. A conexão da CLI também foi autorizada pelo usuário por device flow;
ela não compartilha automaticamente a autenticação do plugin.

.vercelignore exclui .env*, Git, node_modules, dist, .next, outputs, credenciais,
keys e caches. Scripts internos de build dos pacotes são preservados. Dry-run
confere o inventário antes do upload, incluindo fontes e CA pública.
A publicação usa o código cumulativo local, não o commit antigo do GitHub.

## Fontes e validações

Consultados os guias oficiais [Vite](https://vercel.com/docs/frameworks/frontend/vite),
[NestJS](https://vercel.com/docs/frameworks/backend/nestjs),
[Services](https://vercel.com/docs/services/config-reference),
[schema vercel.json](https://openapi.vercel.sh/vercel.json) e
[redirecionamentos Supabase](https://supabase.com/docs/guides/auth/redirect-urls).
Changelog Supabase consultado; nenhuma atualização de SDK necessária.

Build API e dependências: PASS. Typecheck API: PASS. API: 66 testes PASS, incluindo
dez de limites do preview. Lint: PASS sem desativar lint das fontes TS. Build Vite:
PASS; aviso existente de chunk Monaco. Testes Vite: 12 PASS. Smoke HTTP-only: 11
checks PASS com emissor sintético e PostgreSQL descartável, incluindo 401 anônimo,
criação/leitura própria, negação cross-tenant e ausência de matchmaking/Socket.IO.
Não foram feitas escritas de teste no Supabase remoto.

## Diagnóstico do preview — 08/12/2026

O projeto, a equipe e a proteção SSO foram confirmados antes de publicar apenas
em Preview. O deployment mais recente é
`https://dev-league-rcnt5foln-otavio-moury-s-projects.vercel.app` (`dpl_8bHYW3o9hRcAbKz2CfNsDyaLCLhh`), READY. A SPA responde HTTP 200, inclusive em `/education`.

A API continua indisponível. No primeiro teste do entrypoint NestJS oficial,
Vercel executou `/var/task/main.js` como CommonJS apesar do código ESM e retornou
`SyntaxError: Cannot use import statement outside a module`. A compilação local
da API foi então delimitada como CommonJS, com Node 24.x fixado para o runtime.
O preview seguinte ainda falhou antes da inicialização com `Cannot find module
'reflect-metadata'` em `/var/task/main.js`. A plataforma reconheceu o entrypoint
e concluiu o build, mas não empacotou as dependências runtime do workspace. Isso
é um bloqueio de empacotamento da função, não evidência de falha do Supabase.

`/api/v1/health/ready` retorna HTTP 500; `/api/v1/me` também retorna HTTP 500 em
vez do 401 anônimo esperado. Portanto, readiness, autenticação HTTP hospedada e
conectividade da API com o Supabase NÃO foram validadas. Nenhuma migração ou
escrita remota foi executada nesta retomada. A documentação Vercel indica que o
builder escolheu `src/main.ts`; os deployments anteriores com o wrapper custom
também falharam na resolução de módulos. Não será promovido nenhum preview.

O endpoint de invocações detalhadas respondeu que consultas históricas exigem
Observability Plus. Não foi habilitado add-on pago. Logs da janela recente foram
lidos pelo CLI e identificaram tanto o erro ESM quanto a dependência ausente.
Um bypass temporário de acesso ao preview usado na inspeção final foi revogado;
o SSO do projeto permanece ativo.
Smoke HTTP-only: 11 checks PASS com emissor sintético e PostgreSQL descartável,
incluindo 401 anônimo, criação/leitura própria, negação cross-tenant e ausência de
matchmaking/Socket.IO. Não foram feitas escritas de teste no Supabase remoto.

Schema oficial validado com Ajv compatível com seus keywords atuais; a declaração
antiga draft-04 do próprio schema precisou ser omitida no validador local devido
a keywords modernos misturados. O documento enviado ao Vercel não foi alterado
para esconder erros. Resultado local: valid=true. A plataforma também valida no
build remoto; esse resultado deve ser registrado após a publicação.

## Operação

No worktree cumulativo, com a CLI autenticada e o projeto explícito:

```bash
npx vercel@68.7.0 project inspect dev-league-web --scope otavio-moury-s-projects --non-interactive
npx vercel@68.7.0 deploy --dry --json --project prj_WvJo0WgHA3OxqyBsQlvvjeNZirI9 --scope otavio-moury-s-projects
npx vercel@68.7.0 deploy --environment preview --project prj_WvJo0WgHA3OxqyBsQlvvjeNZirI9 --scope otavio-moury-s-projects
```

Não usar --prod, --temporary ou promoção automática. Variáveis antigas NEXT_PUBLIC_
foram preservadas para o fallback histórico; não são consumidas pelo Vite.
Secrets e autenticação local da CLI não devem ser versionados.

O MCP Supabase disponível não expõe alteração de URL Configuration de Auth.
O host de navegador do CUA está indisponível. Caso o Site URL/Redirect URLs ainda
aponte para localhost, a configuração de e-mail deve ser concluída no painel
https://supabase.com/dashboard/project/pfyhseakxuhbcskauuii/auth/url-configuration
com a URL hospedada validada. Login por senha existente não depende desse redirect;
confirmações por e-mail e recuperação dependem. Não se declarou alteração desse
painel sem evidência.
