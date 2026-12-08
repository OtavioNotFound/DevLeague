# 52 — Standard: catálogo real e rascunhos sincronizados

Continuação operacional: [53 — piloto hospedado](53_STANDARD_HOSTED_PILOT.md).
Este documento registra a implementação local anterior à publicação.

Incremento de 08/12/2026 na branch `feat/standard-practice`, a partir de `d832dee`.
A interface do documento 51 foi reutilizada. NestJS/TypeScript, React/JavaScript,
Vite, Supabase Auth e PostgreSQL foram preservados. Sem dependências novas na
aplicação, mudanças de infraestrutura, merge ou comandos de deploy. O checkout
original em main, suas alterações locais e o tag Education foram preservados.

## Experiência e modos

- `/dashboard`, `/practice` e `/practice/:problemId` agora abrem o modo conectado.
  O identificador conectado é o UUID do problema existente, não o slug demonstrativo.
- `?mode=preview` mantém os seis exemplos e rascunhos locais do documento 51.
  Falhas de login/API nunca substituem dados reais por exemplos. A troca de modo
  abre dashboard/catálogo compatível com o destino e confirma descarte quando necessário.
- O catálogo existente foi considerado compatível: problemas publicados, dificuldade,
  categorias, linguagens, versão, enunciado, restrições, starters e exemplos públicos.
  Nenhum catálogo paralelo, seed novo ou teste privado foi enviado ao frontend.
  A abertura continua registrando exposição pelo serviço existente.
- Dashboard, lista, filtros, workspace, estilos, fontes, marca e Monaco/textarea foram
  reutilizados de `standard.jsx`. O login e o cadastro/perfil/aceites reutilizam
  `SignIn`, `AccountSetup` e o cliente Supabase existente, sem conceder papéis Education.
- Há estados de carga, edição não salva, gravação, confirmação, offline e erro.
  Falhas preservam o texto e oferecem retry explícito. Nenhum PUT é repetido
  automaticamente. A recuperação de conflito permite recarregar a versão da conta,
  confirmando o descarte do texto local quando alterado.
- A linguagem fica em `?language=javascript` (ou outra linguagem suportada). Cada
  linguagem usa seu starter e rascunho próprios. Links de retomada levam à linguagem
  efetivamente salva. Uma string vazia é restaurada como vazia, sem fallback para starter.
- “Restaurar código inicial” no modo conectado altera o editor após confirmação;
  só é sincronizado ao salvar. Não existe exclusão remota ou reset geral de conta neste
  incremento. No modo demonstrativo, os resets locais anteriores continuam disponíveis.
- Alterações não salvas são protegidas por confirmação ao navegar, trocar linguagem,
  trocar modo ou sair da conta, além de beforeunload para recarga/saída nativa.
  O router preserva índice nas entradas que gerencia para cancelar back sem perder
  o texto e permitir back/forward posterior. O código conectado não vai ao localStorage.
- Instâncias de editor são isoladas por conta, versão e linguagem. Responses antigas
  de carga são ignoradas; retorno de save atualiza revisão/base confirmada, preservando
  texto digitado durante a requisição. Logout/troca de conta desmonta o estado anterior.
  A obtenção do token também confere se a sessão ainda pertence à conta capturada.
- Não há importação de rascunhos demonstrativos, automática ou manual. Eles permanecem
  no navegador. Não há Run, Submit, judge, conclusão por salvar, rankings ou rating.

Escopo: RF-PROBLEM-001/002/003, filtragem de RF-PRACTICE-003 e edição de RF-EDITOR-001
(reutilização do Monaco; realce JavaScript já existente). Run/Submit de RF-PRACTICE-001/002
continuam fora. As regras do documento 17 e o ADR-011 continuam válidos.

## HTTP e contratos

Base `/api/v1`, Bearer JWT verificado pelo guard existente. `UsersService.requireEligible`
resolve o subject para o usuário interno e aplica os aceites/18+ já exigidos pelo catálogo.
O cliente não escolhe o proprietário. Payloads de save com campos extras, inclusive
`userId`, são recusados. Respostas de rascunhos usam `Cache-Control: private, no-store`.

| Método e rota | Comportamento |
| --- | --- |
| `GET /problems?limit=&cursor=&difficulty=` | Catálogo existente paginado; somente publicados e visíveis para Practice |
| `GET /problems/{problemId}` | Detalhe atual existente; registra exposição do usuário e inclui somente exemplos públicos |
| `GET /me/practice/drafts?limit=&cursor=` | Metadados próprios: `problemId`, `problemVersionId`, `language`, `revision`, `updatedAt`; nunca source |
| `GET /me/practice/drafts/{problemVersionId}/{language}` | `{draft:null}` se ainda não há rascunho; caso contrário, objeto próprio com source |
| `PUT /me/practice/drafts/{problemVersionId}/{language}` | Recebe `{source,revision}`; retorna `{draft:{problemVersionId,language,source,revision,updatedAt}}` |

Lista de rascunhos: limite padrão 50, máximo 100; cursor validado
`<problemVersionId>.<language>`, ordenado por versão/linguagem. A UI consome as páginas
e compõe a coleção atual. Não expõe código de terceiros ou testes privados.

Save usa revisão esperada: `0` cria a revisão `1`; atualizações incrementam a revisão
somente se ela ainda coincide com a persistida. INSERT concorrente também é protegido
pela PK. Um único save vence; o outro recebe `409 PRACTICE_DRAFT_CONFLICT`, sem overwrite
ou conteúdo de outra sessão na resposta. Não há merge automático ou overwrite forçado.
Se o banco gravou, mas a resposta se perdeu, um retry pode resultar em 409: recarregue
explicitamente para reconciliar. O texto permanece disponível para copiar/comparar.

Validações: UUID, linguagem conhecida **e** starter disponível para aquela versão,
problema PUBLISHED e versão practice_visible; source string UTF-8 de até 65.536 bytes,
sem NUL; revisão inteira não negativa dentro do limite PostgreSQL. Source pode ser
vazio ou conter espaços/quebras de linha, sem trim. Erros: 400 para entrada inválida,
401 para auth ausente/inválida/expirada, 403 para conta não elegível, 404 para versão
ou linguagem indisponível e 409 para conflito. O envelope existente mantém requestId.
Requests do frontend têm timeout de 15 s, sem replay automático de escrita.

`packages/contracts/src/index.ts` contém os DTOs públicos. O módulo local e o módulo
HTTP do piloto registram catálogo/rascunhos; o módulo hospedado não recebeu Run/Submit,
Redis, worker, Socket.IO ou novas rotinas competitivas.

## Persistência e migration

`0017_practice_drafts.sql` é aditiva, seguindo o runner/checksum existente. Cria somente
`devleague.practice_draft` e seu índice/política. Não altera migrations aplicadas,
conteúdo do catálogo, identidades ou tabelas Education.

- PK `(user_id, problem_version_id, language_key)`.
- FK para `app_user` e para o starter composto da versão/linguagem, com cascade na
  exclusão dos pais. Índice complementar cobre a FK de versão/linguagem.
- Source text NOT NULL com limite por octet_length, revisão positiva e updated_at
  do relógio do PostgreSQL. Código não é enviado a outbox, judge, Redis ou logs.
- RLS habilitada e forçada; USING/WITH CHECK com o usuário interno definido pelo
  servidor em `set_config('devleague.practice_user_id', ..., true)` por transação.
  Todas as consultas também filtram explicitamente por proprietário. PUBLIC, anon
  e authenticated não recebem acesso à tabela; esses dois últimos têm privilégios
  revogados quando os papéis existem. Não é uma API direta Supabase/PostgREST.
- Validação de disponibilidade e gravação ocorrem na mesma transação curta, com
  locks compartilhados nos registros de catálogo. CAS é uma operação SQL atômica.

Upgrade testado sobre as 16 migrations anteriores, com sentinelas de identidade e
Education e comparação do catálogo. Apenas 0017 foi aplicada; segunda execução foi
no-op com checksum verificado. Instalação desde banco vazio também passou.
Não se aplicou migration em banco hospedado. Rollback de aplicação pode apenas deixar
esta tabela sem uso; removê-la elimina os rascunhos e requer decisão/backup explícitos.
Se o papel exclusivo da API diferir do migrador, seus privilégios de tabela devem ser
conferidos na liberação; nunca conceder acesso a papéis de navegador para contornar isso.

## Verificação executada

Ambiente: Node 26.13.0 e pnpm 11.16.0. O aviso existente do backend (`24.x`) permanece;
o workspace exige >=24. Build Vite mantém avisos de chunks grandes do Monaco.
PostgreSQL 17.12 temporário em loopback foi preparado fora do repositório, com binários
`@embedded-postgres/linux-x64@17.12.0-beta.19` em `/tmp/devleague-pg-runtime`.
Isso é ferramenta local de teste, sem dependência/lockfile da aplicação ou serviço pago.

| Check/comando | Resultado |
| --- | --- |
| `pnpm install --frozen-lockfile` | PASS; sem alteração de dependências |
| `pnpm --filter @devleague/web-vite test` | 28 PASS, zero skips; inclui 6 novos testes de sessão remota/HTTP |
| `pnpm --filter @devleague/api test` | 83 PASS, incluindo 10 testes novos de validação |
| `pnpm --filter @devleague/persistence test` sem URLs | 23 PASS, 31 SKIP; não confundir skips com integração validada |
| `TEST_DATABASE_URL=<local descartável> pnpm --filter @devleague/persistence exec vitest run src/practice/practice-draft-store.integration.test.ts` | 6 PASS reais: persistência, isolamento, concorrência de criação/update, paginação, limites, disponibilidade e RLS sem bypass |
| Mesmo comando para `src/education/education-store.integration.test.ts` | 6 PASS; inclui 5 casos de banco e contrato do alvo descartável |
| `pnpm --filter @devleague/api... build` e `pnpm --filter @devleague/contracts build` | PASS |
| `pnpm --filter @devleague/api typecheck`, `@devleague/persistence typecheck`, `@devleague/contracts typecheck` | PASS |
| `pnpm exec eslint apps/api/src packages/persistence/src packages/contracts/src apps/web-vite/src apps/web-vite/vite.config.js --max-warnings=0` | PASS |
| `pnpm --filter @devleague/web-vite build` | PASS; frontend JavaScript sem typecheck TS separado |
| `TEST_DATABASE_URL=<novo banco local vazio> node scripts/standard-migration-smoke.mjs` | PASS no upgrade 16 → 17, preservação e reexecução |
| `TEST_DATABASE_URL=<local descartável> node scripts/standard-connected-smoke.mjs` | PASS: HTTP, banco e Chromium reais; auth descrita abaixo |
| `node apps/web-vite/scripts/standard-browser-smoke.mjs` | PASS: demonstração, Monaco/fallback, teclado/foco, reduced motion, storage, histórico e 320/768/1440 |
| Smoke demonstrativo Education existente | PASS com Chromium instalado, cópia temporária sem `channel:chrome` (Chrome de sistema ausente) |
| `TEST_DATABASE_URL=<local descartável> node scripts/pi-education-types-smoke.mjs` | PASS: 22 verificações HTTP e jornada de autoria, marcos, entrega/projeto, rubrica, privacidade/publicação de nota, refresh e 320/768/1440 |
| `git diff --check` e revisão staged de secrets | PASS antes dos commits |

O smoke conectado valida código vazio, save/refresh/logout/login, outro contexto de
navegador, duas contas, troca de conta, auth inválida/expirada, 400/401/404/409,
concorrência, offline/retry, linguagem/desafio, retomada, back cancelado/confirmado e
forward. Também atrasa **respostas reais** em trânsito para comprovar que save não
apaga edições posteriores e que response da conta A não aparece na conta B. Nenhum
JSON de persistência é fabricado. O cenário de token expirado modifica somente o
header do request com token expirado assinado pelo emissor local, e a API o recusa.

**Limite da evidência de autenticação:** o fixture usa emissor local sintético com
ES256/JWKS e o mesmo SDK cliente, guard e resolução de usuário NestJS. PostgreSQL e
persistência são reais. Não é login no Supabase hospedado. As identidades do fixture
são geradas novamente quando o processo é reiniciado. Os testes unitários de rede
usam respostas isoladas e estão separados dessa evidência real de banco/HTTP.
Supabase/Render/Vercel hospedados, Redis, Firefox, Safari e leitor de tela: NÃO EXECUTADOS.

Na regressão Education, o smoke antigo usava campos de autoria/navegação anteriores
ao frontend atual. Os seletores foram atualizados sem remover verificações. A execução
revelou regra CSS já presente em d832dee que escondia `.review-workspace` na aba de
correções; a exceção pontual foi adicionada. Não houve redesenho ou mudança de backend
Education. O teste agora passa pela fila visível e publica feedback manual.
A primeira execução da nova suíte de rascunhos passou os casos, mas falhou na limpeza
por FK: o teardown passou a remover somente os próprios starters/versão antes do problema.

### Falhas competitivas preexistentes

A ampliação opcional em banco separado (`devleague_test_standard_competitive`) resultou
em **13 PASS / 3 FAIL** em `competitive-store.integration.test.ts`. As mesmas três falhas
foram reproduzidas no worktree destacado de **d832dee**, com outro banco vazio e apenas
as 16 migrations originais. Código/regras competitivas não foram alterados para escondê-las:

- `RF-RATE-004 applies rating and match.finished outbox exactly once`.
- `finishes a resolving timeout as soon as the last pending verdict is not accepted`
  (violação da constraint `match_check` no fixture).
- `hides the competitive problem until both participants are ready`.

Portanto, o conjunto ampliado não está totalmente verde. Esse backlog competitivo
permanece separado do aceite dos rascunhos; os gates continuam fechados.
Capturas e relatórios sanitizados: `docs/assets/standard-connected/`.
Logs completos de navegador ficam no `output/playwright/` ignorado. As capturas de
workspace desktop/mobile foram inspecionadas e mostram somente dados sintéticos.

## Prévia e próximos passos operacionais

Prévia conectada local desta sessão: **http://127.0.0.1:5173/dashboard**.
API, emissor de teste e PostgreSQL temporários ficaram ativos. Contas sintéticas
`teacher@example.test` e `student@example.test`; senha pública exclusiva do fixture
`test-adult-only`. Nenhuma dessas contas/senha pertence ao ambiente hospedado.

Para reiniciar com um banco **local descartável** preparado:

```sh
pnpm --filter @devleague/api... build
TEST_DATABASE_URL=<URL-loopback-do-banco-de-teste> pnpm dev:pi:fixture
```

A demonstração sem banco continua em `/dashboard?mode=preview`. `localhost` e
`127.0.0.1` têm storages distintos; use a URL exata acima para o fixture com auth.
Sem fixture, `pnpm dev:pi` usa as variáveis públicas existentes de Supabase e proxy API;
a ausência de configuração é exibida e não ativa exemplos automaticamente.

Para integração hospedada futura, fora desta tarefa: revisar/aplicar 0017 pelo processo
aprovado, disponibilizar a versão correspondente da API e do Vite, conferir URL/chave
pública e proxy/CORS e repetir a jornada com duas contas adultas de desenvolvimento em
contextos separados. Nenhuma chave administrativa é necessária para esta funcionalidade.
Não usar produção para essa validação. Não houve alteração de auth, secrets ou hosting.

Limitações: sem importação local, exclusão remota de rascunho, merge de conflitos,
sincronização ao vivo entre abas, fila offline ou backup de texto conectado no navegador.
Somente saves confirmados sobrevivem a fechar a página. O catálogo consome páginas na
camada de dados e filtra no cliente; busca/paginação remota pode ser incrementada se crescer.
A interface abre a versão publicada atual: rascunhos de versões anteriores não são
aplicados silenciosamente à nova versão; histórico/migração explícita ficam para depois.
Enunciados Markdown são apresentados como texto seguro com quebras de linha, sem HTML.
Execução, judging, rankings, Tracks e Projetos continuam fora do recorte.
