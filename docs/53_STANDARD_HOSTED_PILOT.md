# 53 — Standard: publicação do piloto de desenvolvimento

Registro de 08/12/2026. **Publicação verificada; aceite do fluxo autenticado
hospedado BLOQUEADO.** As credenciais das contas adultas sintéticas estão somente
no computador da escola e não estão disponíveis neste computador. O proprietário
determinou continuar os checks independentes, sem redefinir senhas ou solicitar
secrets na conversa. Nenhum login hospedado foi fabricado como evidência.

## Artefatos publicados e autorização

A arquitetura do documento 52 foi preservada: React/JavaScript/Vite, NestJS,
Supabase Auth e PostgreSQL. Nenhum componente, dependência, configuração global,
regra de autenticação ou gate foi alterado neste incremento operacional.

Frontend e backend publicados usam o mesmo commit
`1ce71e6f3a0df710679aa059fcd197bf3b7dbd6e`, descendente de `2d2d5e6`.

| Recurso existente | Artefato observado |
| --- | --- |
| Supabase DEVELOPMENT | `pfyhseakxuhbcskauuii`, DevLeague, PostgreSQL 17.12 |
| Render Free | `srv-dcc320navr4c73f1o0eg`, devleague-api-pilot |
| Deploy Render | `dep-dcc989t9fdbs73f6jg6g`, **live**, concluído em `2026-12-08T23:36:41.117291Z` |
| Backend | https://devleague-api-pilot.onrender.com |
| Vercel Preview existente | `dpl_2QL9qpzfov9TFopYVegQHcE9Nf1s`, **READY**, branch feat/standard-practice |
| Frontend protegido | https://dev-league-i6iho5qe7-otavio-moury-s-projects.vercel.app/dashboard |

O guard Render aceita somente `hosting/render-pilot`. Após aprovação explícita do
proprietário, essa referência remota avançou por **fast-forward de e120b6e até
1ce71e6**, sem force push. O serviço manteve Free e auto-deploy desligado. Houve
um deploy manual do backend, depois da migration. O Preview já existente nesse
commit foi reutilizado; não se criou serviço ou publicação manual redundante.
O módulo HTTP do piloto continua sem execução de código e sem rotas competitivas.

`main` permaneceu em `e0a3819d8a3272aae2eb0420096d372949b2f41e` e o tag
`v0.1.0-education-mvp` continua apontando para
`7456309a04c1b9521c001fb49313e942ea193a8c`. O checkout original sujo e os demais
worktrees foram preservados. Os novos registros ficam na branch feat, sem novo
avanço de hosting/render-pilot. Não houve publicação em produção.

## Migration 0017

O projeto foi conferido com o ref fixado pelo guard e a documentação de hosting.
As 16 entradas anteriores de `devleague.schema_migration` tinham checksums iguais
aos arquivos locais. A tabela de rascunhos ainda não existia. Foram inspecionadas
as dependências de usuário e starter composto, RLS, privilégios e compatibilidade.

Antes do banco hospedado, em três bancos **locais descartáveis** PostgreSQL 17.12:

- Instalação vazia com as 17 migrations: PASS.
- Upgrade 16 → 17, sentinelas de identidade/Education e catálogo preservados,
  segunda execução sem mudanças: PASS (`scripts/standard-migration-smoke.mjs`).
- Envelope transacional exato da aplicação hospedada: PASS; repetição recusada
  com segurança, sem reaplicação.

A migration original foi aplicada por ferramenta Supabase no projeto autorizado,
em transação com advisory lock, timeout de lock e conferência do histórico. O mesmo
envelope registrou o checksum original no histórico da aplicação. Não foram
reexecutadas ou reescritas migrations anteriores.

- Arquivo: `0017_practice_drafts.sql`.
- SHA-256: `043cdadf6a84485065ef6384760f7365fc68abc9e32ff50713b3e19a82573db0`.
- Aplicação: `2026-12-08T23:29:44.304942+00:00`.
- Histórico posterior: 17 migrations, checksum de 0017 confirmado.
- `practice_draft`: RLS habilitada e forçada; política por proprietário com
  USING/WITH CHECK. Nenhum grant para PUBLIC, anon ou authenticated.
- Nenhum rascunho hospedado criado por esta validação.

A mudança cria apenas tabela, índice, política e restrições dos rascunhos. Não
altera catálogo, usuários ou dados Education. Contagens antes/depois iguais:

| Tabela Education | Antes | Depois |
| --- | ---: | ---: |
| organizations | 2 | 2 |
| classrooms | 4 | 4 |
| assignments | 6 | 6 |
| submissions | 6 | 6 |
| feedback | 6 | 6 |

Contagens preservadas são um check de impacto, não substituem regressão funcional
autenticada. Persistência, autorização por sessão, limites e CAS continuam descritos
no documento 52; não se concedeu acesso direto do navegador à tabela.

## Verificação executada nesta sessão

| Check | Resultado e limite |
| --- | --- |
| `pnpm install --frozen-lockfile` | PASS; sem alteração de dependências |
| `pnpm --filter @devleague/api... build` | PASS |
| `pnpm --filter @devleague/api test` | 83 PASS locais |
| `pnpm --filter @devleague/web-vite test` | 28 PASS locais |
| `pnpm exec eslint apps/api/src packages/persistence/src packages/contracts/src apps/web-vite/src apps/web-vite/vite.config.js --max-warnings=0` | PASS |
| `pnpm --filter @devleague/web-vite build` | PASS; aviso existente de chunks Monaco |
| Instalação/upgrade/envelope da migration em bancos descartáveis | PASS, conforme acima |
| Render `/health` e `/health/ready` | 200 reais; prontidão PostgreSQL |
| Render catálogo, rascunhos e Education sem Bearer | 401 reais |
| Preview → proxy `/api/v1/health` e `/health/ready` | 200 reais |
| Proxy `/me`, `/problems`, `/me/practice/drafts`, `/education/workspace` sem sessão | 401 JSON da aplicação |
| Proxy `/matchmaking/entry` | 404; gate preservado |
| Supabase Auth settings e JWKS públicos | 200; não comprovam login de conta |
| Chromium no Preview real | PASS para checks públicos descritos abaixo |
| Consulta de logs do build Render | INDISPONÍVEL: ferramenta retornou 503/Loki indisponível; problema reportado ao Render |
| `node --check scripts/standard-hosted-readiness.mjs` e `git diff --check` | PASS antes do commit |

Node 26.13.0 e pnpm 11.16.0; permanece o aviso do backend sobre Node 24.x.
O build command do serviço inclui testes da API, mas não se atribui contagem de
testes ao log remoto indisponível. As contagens acima são das execuções locais.

`scripts/standard-hosted-readiness.mjs` foi executado contra o Preview real, sem
interceptar respostas HTTP e sem emissor de tokens sintéticos. Confere bundle Vite
apontando para o Supabase autorizado, ausência do fixture local, proxy e login
visível nas rotas `/dashboard`, `/practice`, desafio direto e `/education`, inclusive
após refresh. Validou foco E-mail → Senha por teclado, preferência reduced-motion
e ausência de overflow nas telas públicas em 320, 768 e 1440 px. Zero pageerrors.
Isso **não valida o workspace autenticado**, conflitos ou salvamento hospedado.
Relatório retorna `publicationChecks: PASS` e `workflowAcceptance: BLOCKED`.

O acesso anônimo ao Preview continua redirecionando para proteção Vercel. O teste
usou compartilhamento temporário restrito ao deployment. Um primeiro token foi
exposto em saída de ferramenta, imediatamente revogado e comunicado ao proprietário.
O substituto foi mantido em arquivo privado temporário e também revogado ao final;
o arquivo foi removido. Nenhum token foi incluído nos artefatos. SSO nunca foi
desabilitado, nem foram alteradas configurações globais de produção.

### Não executado / bloqueado

Credenciais autorizadas locais foram procuradas sem imprimir valores. O proprietário
confirmou que o arquivo da escola não está neste computador. Permanecem bloqueados:

- Catálogo após login real; salvar, recarregar, sair e entrar para recuperar código.
- Recuperação em outro contexto de navegador e isolamento de duas contas.
- Linguagem/versão, autenticação expirada e conflitos preservando texto no editor.
- Regressão Education autenticada de professor/aluno.

Os testes locais de persistência com PostgreSQL e emissor sintético do documento 52
continuam válidos como evidência local, **não** como login Supabase hospedado.
Nenhuma senha foi redefinida, conta nova criada ou resposta mockada usada como prova
de integração. Acesso sem autenticação foi realmente negado no piloto.

As três falhas competitivas de d832dee permanecem separadas: rating/outbox exatamente
uma vez, timeout resolving (`match_check` no fixture) e visibilidade antes de ambos
ready. O log anterior registra 13 PASS / 3 FAIL no baseline. Nesta sessão foi
conferida a ausência de diff em domínio/CompetitiveStore entre d832dee e 1ce71e6;
a suíte competitiva **não foi reexecutada**. Não houve reparos fora do escopo.

## Evidências e retomada

Relatórios sanitizados e duas capturas inspecionadas estão em
`docs/assets/standard-hosted/`. A captura desktop mostra login Standard; a mobile,
login Education. Não são capturas de persistência autenticada.

Para repetir somente readiness, disponibilize novo acesso temporário autorizado ao
Preview em arquivo local ignorado, modo 0600, com `origin` e `shareUrl`, sem registrar
a URL secreta. Execute:

```sh
PREVIEW_ACCESS_FILE=<arquivo-privado-local> node scripts/standard-hosted-readiness.mjs
```

Depois revogue o acesso temporário e remova o arquivo. O script não obtém credenciais
nem faz login. Seu exit 0 confirma apenas os checks públicos de publicação.

Para concluir o aceite, disponibilize por meio seguro local o arquivo ignorado com
as duas contas adultas sintéticas existentes. Não envie secrets no chat ou Git.
No Preview protegido, entre via Supabase real e complete os casos bloqueados acima
em dois contextos independentes; confirme as revisões e a recuperação após logout.
Execute também o smoke professor/aluno nas atividades existentes, com dados sintéticos.
Nunca aponte scripts de fixture/migration-smoke ou TEST_DATABASE_URL para o banco
hospedado: eles foram escritos para alvos descartáveis.

Prévia local mantida: http://127.0.0.1:5173/dashboard (fixture sintético local;
não é evidência hospedada). Produção, main, infraestrutura adicional, execução,
rankings, X1, Tracks e Projetos permanecem fora.

## Recuperação operacional

Em falha de aplicação, restaure um artefato anterior compatível pelo painel do
serviço existente. O deploy Render anterior era `dep-dcc5ut5g1s2s73fkc8ng`, commit
`84dd670ee909c3db451bd39195d7d46b8cd11a49`; valide Education e saúde após rollback.
Mantenha Free e os guards, sem habilitar competição ou promover produção.
No frontend, retorne ao Preview Education anterior registrado no documento 50,
sem alterar aliases de produção. Não publique backend novo sem conferir a migration.

**Mantenha 0017 e seus dados no banco mesmo ao voltar o código.** A tabela pode
ficar sem uso. Não execute DROP, reset, rollback destrutivo ou edição do histórico.
O hash e o recibo permitem confirmar que não deve ser reaplicada. Qualquer remoção
futura exige decisão e backup próprios. O próximo incremento recomendado é concluir
o aceite autenticado hospedado antes de expandir o produto.

Atualização de 09/12/2026: [recuperação e diagnóstico das contas](54_STANDARD_HOSTED_RECOVERY.md).
O arquivo privado agora está disponível, mas a ausência das duas contas no Auth
foi confirmada. O bloqueio atual e os checks reexecutados estão no documento 54.
