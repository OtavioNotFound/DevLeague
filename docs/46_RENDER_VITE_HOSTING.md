# 46 — Piloto hospedado: Vercel + Render + Supabase

Atualizado em 08/12/2026. Esta configuração substitui o backend Vercel Services
documentado historicamente em [45](./45_VERCEL_VITE_PREVIEW.md). O documento 45
registra tentativas anteriores; sua seção de arquitetura não representa o piloto
atual.

## Arquitetura atual

- Vercel Preview: frontend JavaScript/React/Vite, publicado de
  `apps/web-vite/dist`.
- Render Free `devleague-api-pilot`: API NestJS existente, branch
  `hosting/render-pilot`, início via `pnpm --filter @devleague/api start`.
- Supabase de desenvolvimento existente: PostgreSQL e Supabase Auth.
- Vite chama `/api/v1`; a regra de rewrite da Vercel encaminha `/api/*` ao
  serviço Render. O navegador mantém chamadas same-origin e não precisa de CORS
  adicional para esse fluxo.

`vercel.json` define o framework Vite, instalação filtrada pelo workspace,
build `pnpm --filter @devleague/web-vite build`, saída `apps/web-vite/dist`,
proxy da API e fallback SPA. O framework global do projeto Vercel não foi
alterado. Deploys são Preview; não usar `--prod`.

## Render

Serviço existente: `srv-dcc320navr4c73f1o0eg`, Free. Build configurado:

```sh
corepack enable && pnpm install --frozen-lockfile --prod=false \
  && pnpm --filter @devleague/api... build \
  && pnpm --filter @devleague/api test
```

Start:

```sh
pnpm --filter @devleague/api start
```

O servidor escuta em `0.0.0.0` usando `PORT`. Para o piloto, configure no Render
`DATABASE_URL` com a conexão do banco de desenvolvimento, além dos gates de
host já documentados no código. Nunca use prefixo `VITE_` nesse segredo. A URL
foi inserida diretamente no ambiente do serviço para este teste a pedido do
proprietário; rotacione a senha depois da validação. Nenhum valor é registrado
neste documento.

Não execute migrations automaticamente neste serviço. Migrações continuam um
passo local controlado contra banco descartável ou uma ação separadamente
autorizada. Competitive execution, matchmaking e ranked permanecem desativados.

Render Free pode suspender serviços ociosos e causar cold start. A interface
deve informar espera e permitir nova tentativa manual, sem retries ilimitados.

## Validação local

Na raiz do monorepo, com Node 24.x e pnpm 11.16.0:

```sh
pnpm install --frozen-lockfile
pnpm --filter @devleague/api... build
pnpm --filter @devleague/api test
pnpm --filter @devleague/web-vite build
pnpm --filter @devleague/web-vite test
pnpm exec eslint apps/api/src/education/education-pilot.guard.test.ts --max-warnings=0
```

`pnpm test:pi:http` exige `TEST_DATABASE_URL` apontando para banco descartável
em `127.0.0.1`, com nome terminado em `_test`; nunca use `DATABASE_URL` remoto
nesse smoke test. Integrações sem `TEST_DATABASE_URL`/`TEST_REDIS_URL` são
SKIP, não PASS. Para desenvolver a interface: `pnpm dev:pi`.

## Validação hospedada — 08/12/2026

Commit `e10cc001` foi publicado apenas em `hosting/render-pilot`. O Preview
Vercel correspondente ficou READY em
`https://dev-league-kzmxsvr4c-otavio-moury-s-projects.vercel.app`; a página
`/education` e uma atualização direta da rota responderam HTTP 200. A proteção
SSO foi mantida. Build Vite remoto completou; aviso de chunks Monaco acima de
500 kB permanece.

O deployment Render `dep-dcc3cqd9fdbs73bftovg` ficou live, com build e suíte da
API aprovados (15 arquivos, 73 testes). O teste hospedado confirmou:

- `/api/v1/health`: HTTP 200.
- `/api/v1/me` sem token: HTTP 401, como esperado.
- `/api/v1/health/ready`: HTTP 503, dependência `postgres`, razão genérica
  `connection_failed`.

Assim, o frontend, proxy Vercel→Render e autenticação negativa estão verificados;
conectividade do Render ao banco, login Supabase e workflows persistentes ainda
não estão aprovados. O serviço iniciou corretamente e montou as rotas. O
`DATABASE_URL` atual usa o endpoint direto Supabase; o erro detalhado de socket
é ocultado intencionalmente pela API. A causa específica ainda não foi provada.
Como orientação, a documentação do Supabase recomenda Shared Pooler em modo
Session para redes IPv4-only; copie host, usuário e conexão completos no botão
Connect do projeto, sem compor o hostname manualmente. Não habilitar add-on IPv4
pago. Depois de atualizar `DATABASE_URL` no Render e fazer Save and Deploy,
repetir readiness. Rotacionar a senha temporária ao concluir.

Playwright/Chromium local não conseguiu entrar no Preview: o browser local
recebeu a página de login SSO. Acesso via Playwright também não ficou disponível
pelo host CUA. O MCP Vercel autorizado confirmou status HTTP/HTML e proxy, mas
não substitui verificação visual de navegador nem o fluxo autenticado. Não foram
usadas contas reais/sintéticas para login ou escrita no banco hospedado.

