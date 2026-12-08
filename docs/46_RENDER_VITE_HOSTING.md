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

## Status registrado

- Configuração frontend-only da Vercel dry-run validada antes da publicação.
- Render e Vercel hospedados precisam ser verificados após o deploy deste
  branch. Um build verde não comprova readiness, conectividade do banco ou
  workflow autenticado.
- Endpoints a conferir: `/api/v1/health`, `/api/v1/health/ready` e
  `/api/v1/me` (sem token deve negar acesso, normalmente 401).
- Supabase Auth e fluxos Educação devem ser testados com contas sintéticas
  autorizadas; não registrar credenciais pessoais neste repositório.

