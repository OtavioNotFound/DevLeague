# 29 — Setup e verificação do ambiente

Executado em 07/12/2026 (America/Recife). Repositório inicialmente sem alterações.
Nenhum deploy, serviço pago, migration aplicada ou secret criado.

## Skills globais

Instaladas em ~/.codex/skills usando o instalador oficial OpenAI, com todos os
SKILL.md presentes, frontmatter validado e nenhum symlink quebrado:

- `frontend-design`: [anthropics/skills](https://github.com/anthropics/skills), caminho `skills/frontend-design`.
- `webapp-testing`: [anthropics/skills](https://github.com/anthropics/skills), caminho `skills/webapp-testing`.
- `ui-ux-pro-max`: [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), caminho `.claude/skills/ui-ux-pro-max`.
- `animate`: [emilkowalski/skills](https://github.com/emilkowalski/skills), caminho `skills/animate`.
- `improve-animations`: [emilkowalski/skills](https://github.com/emilkowalski/skills), caminho `skills/improve-animations`.
- `web-design-guidelines`: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), caminho `skills/web-design-guidelines`.
- `composition-patterns`: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), caminho `skills/composition-patterns`.
- `supabase`: [supabase/agent-skills](https://github.com/supabase/agent-skills), caminho `skills/supabase`.
- `supabase-postgres-best-practices`: [supabase/agent-skills](https://github.com/supabase/agent-skills), caminho `skills/supabase-postgres-best-practices`.
- `playwright`: [openai/skills](https://github.com/openai/skills), caminho `skills/.curated/playwright`.

A busca Python de ui-ux-pro-max também foi executada com sucesso. As skills ficam
disponíveis no próximo turno; reabra a sessão se o catálogo não atualizar.
composition-patterns contém recomendações React e não autoriza seu uso na migração.

Superpowers instalado pelo marketplace oficial: `codex plugin add
superpowers@openai-curated --json`. Verificação específica com `codex plugin list
--marketplace openai-curated --json`: installed=true, enabled=true, versão de cache
981b02c0. Fonte original: https://github.com/obra/superpowers. A documentação upstream
atual orienta marketplace, em vez do antigo .codex/INSTALL.md (arquivo ausente).
Referência de comandos: https://learn.chatgpt.com/docs/developer-commands.

## Ferramentas e dependências

| Ferramenta       | Versão / instalação                                                                |
| ---------------- | ---------------------------------------------------------------------------------- |
| Node.js          | 26.13.0, existente /usr/bin/node; satisfaz >=24                                    |
| npm              | 12.2.2, existente                                                                  |
| Git              | 2.56.0, existente                                                                  |
| pnpm             | 11.16.0, instalado em ~/.local/bin; packageManager já fixava essa versão           |
| ESLint           | 9.39.5, dependência existente; upstream sinaliza fim do suporte                    |
| TypeScript       | 5.9.3, existente; mantido no backend e frontend legado                             |
| Prettier         | 3.10.2, nova devDependency raiz                                                    |
| @playwright/test | 1.65.2, nova devDependency raiz                                                    |
| Chromium         | 159.0.8154.6, binários Playwright v1255 e headless shell em ~/.cache/ms-playwright |

`npm install -g pnpm@11.16.0` falhou EACCES em /usr; alternativa concluída com
`npm install -g --prefix ~/.local pnpm@11.16.0`. ~/.local/bin já estava no PATH.
Nenhuma duplicação de Node/Git/ESLint. Dependências transitivas de Playwright foram
incluídas no lockfile; nenhuma dependência de runtime removida ou alterada
intencionalmente. pnpm-workspace.yaml existente e suas políticas foram preservados.
Não instalado Vite antes da decisão de migração. Sem Docker, psql ou redis-server
no PATH; serviços PostgreSQL/Redis/Supabase ainda precisam ser configurados.

## Arquivos

- AGENTS.md: regras de documentação, design, skills, escopo, backend e verificação.
- docs/28_FRONTEND_MIGRATION_ASSESSMENT.md: inventário e decisões pendentes.
- Este relatório e README.md: instruções e resultados.
- package.json / pnpm-lock.yaml: ferramentas e scripts de formatação/smoke.
- .prettierrc.json / .prettierignore: configuração inicial sem reformatar legado.
- .gitignore: relatórios Playwright/test-results.
- scripts/smoke-browser.mjs: smoke reproduzível em dados públicos demonstrativos.

## Resultados executados

| Comando / verificação                                            | Resultado                                                                                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| pnpm install --frozen-lockfile                                   | PASS, antes e depois das dependências novas                                                                   |
| pnpm check                                                       | PASS: build dos nove projetos, tipos, lint e testes                                                           |
| pnpm lint / pnpm test separados                                  | PASS                                                                                                          |
| Testes unitários                                                 | 96 PASS; 17 testes de integração SKIP na execução geral                                                       |
| pnpm test:integration                                            | 16 PostgreSQL + 1 Redis SKIP, URLs descartáveis ausentes                                                      |
| node scripts/smoke-browser.mjs                                   | PASS: criar turma, busca vazia, reload, 320/768/1440 px, nenhum pageerror                                     |
| pnpm dev:web                                                     | PASS, servidor em localhost:3000, /schools carregou no Chromium                                               |
| pnpm dev:api sem env                                             | FAIL: MatchLifecycleService exige DATABASE_URL com scheduler habilitado por padrão                            |
| MATCH_LIFECYCLE_ENABLED=false pnpm --filter @devleague/api start | PASS de inicialização limitada: health 200, ready 503 configuration_missing                                   |
| pnpm exec prettier --check .                                     | FAIL: 148 arquivos fora da formatação na primeira execução, incluindo legado; não houve reformatação em massa |
| git diff --check                                                 | PASS                                                                                                          |

O smoke não valida autenticação Supabase, Monaco, judge, sockets reais nem fluxo
competitivo. Build/unit tests comprovam compatibilidade estrutural do backend,
mas integração real continua pendente. O scheduler não foi alterado para ocultar
configuração ausente; configure PostgreSQL antes do desenvolvimento completo.
ESLint 9 requer planejamento de atualização separado, sem upgrade major incidental.

## Iniciar o projeto

Na raiz, após preencher somente valores de desenvolvimento em arquivos ignorados:

```bash
pnpm install --frozen-lockfile
cp -n .env.example .env
cp -n apps/web/.env.example apps/web/.env.local
# Edite .env: DATABASE_URL PostgreSQL local e REDIS_URL local.
# Edite ambos os arquivos com URLs/chaves públicas do Supabase de desenvolvimento.
# O exemplo web ativa DEMO_MODE; defina false para usar integração real.
pnpm db:migrate
pnpm build
```

Terminais separados:

```bash
pnpm dev:api
pnpm dev:web
pnpm dev:matchmaker
# Só iniciar worker após configurar provider real ou fake explicitamente local:
pnpm dev:worker
```

Web: http://localhost:3000. Demonstração pública: /schools.
API: http://localhost:3001/api/v1/health. OpenAPI: http://localhost:3001/api/docs.
Worker exige JUDGE_PROVIDER configurado. Não habilitar ranked/competição real sem
judge autoritativo. Para verificar apenas liveness sem banco, após `pnpm build`:

```bash
MATCH_LIFECYCLE_ENABLED=false pnpm --filter @devleague/api start
# readiness retorna 503; isso não disponibiliza operações persistentes.
```

Com frontend rodando, `pnpm test:smoke:web`. Para integração, forneça
TEST_DATABASE_URL e TEST_REDIS_URL exclusivamente descartáveis antes de
`pnpm test:integration`. Nunca usar serviços de produção nesses testes.

## Migração

Nenhuma rota migrada. Não é uma mudança pequena: há 19 páginas, dois handlers de
runtime, lifecycle React, metadata e deploy Next. A avaliação recomenda Vite
paralelo incremental; requer aprovação de SPA versus multipágina, hospedagem dos
assets Pyodide/Lua e estratégia de cutover. Backend e contratos serão preservados.
