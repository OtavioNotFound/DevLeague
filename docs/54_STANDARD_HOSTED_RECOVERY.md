# 54 — Standard: recuperação e diagnóstico hospedado

Registro de 09/12/2026. **Aceite autenticado BLOQUEADO: as duas contas preparadas
não existem no Supabase de desenvolvimento.** Os checks públicos de publicação
passaram. Não se iniciou o incremento de frontend condicionado ao aceite.

## Estado recuperado

O checkout original `~/.codes/NERDFUDIDO/DevLeague` está em main com alterações
locais. Foi preservado integralmente, assim como os worktrees do bridge. Não se
iniciou/reiniciou o bridge. O worktree ausente `/tmp/devleague-standard` foi
recriado em `feat/standard-practice`, a partir de `e29e557cb6bf6552d810e011ce14498b8dc13ea6`.
Fetch e ls-remote confirmaram:

- `origin/feat/standard-practice`: e29e557 antes deste registro.
- `origin/hosting/render-pilot`: 1ce71e6f3a0df710679aa059fcd197bf3b7dbd6e.
- `origin/main`: e0a3819d8a3272aae2eb0420096d372949b2f41e.
- Tag anotado Education: f5053615271c0514f112b8640864f43c3514deef,
  apontando para 7456309a04c1b9521c001fb49313e942ea193a8c.

README, AGENTS, documentos 51–53, escopo/instruções e histórico Education/hosting
foram consultados. O recorte segue ADR-011, RF-PROBLEM-001/002/003,
RF-PRACTICE-003 e RF-EDITOR-001, sem alterar contratos ou regras desses requisitos.
Não houve mudança de produto, dependências, migrations ou configuração remota.

## Contas: evidência e ação mínima

O arquivo privado `/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env`
existe em modo 0600 e contém os quatro campos esperados. Seu conteúdo não foi
impresso, copiado ao repositório ou enviado ao navegador de teste.

O endpoint real `POST /auth/v1/token?grant_type=password` respondeu **400 /
invalid_credentials** para TEACHER e STUDENT. Isso isoladamente não prova ausência.
Uma consulta administrativa somente de leitura em `auth.users`, comparando hashes
dos e-mails sem retorná-los, confirmou **account_exists=false para ambos**.
Existem três usuários confirmados nesse projeto; nenhum corresponde às contas
preparadas. Esses usuários existentes não foram modificados.

Não há chave Auth Admin no arquivo preparado, no ambiente do processo ou nos
arquivos locais de configuração inspecionados. O conector SQL foi usado somente
para leitura; não se tentou criar usuários por escrita direta nas tabelas Auth.

Ação do operador: abrir [Authentication → Users do projeto de desenvolvimento](https://supabase.com/dashboard/project/pfyhseakxuhbcskauuii/auth/users),
selecionar **Add user → Create new user** e criar cada conta usando o respectivo
par e-mail/senha do arquivo privado. Confirmar apenas esses usuários na criação;
preservar confirmação global e usuários existentes. Não enviar credenciais no chat.
Depois, repetir o preflight e concluir perfil/18+/aceites pela interface suportada.

Criar usuário Auth não concede papel Education. Após bootstrap, verificar vínculos
TEACHER/STUDENT; se ausentes, preparar o provisionamento restrito previsto no
documento 32 e confirmar seu escopo antes de qualquer escrita administrativa.
Os dados Education existentes não foram reutilizados sob identidade presumida.

## Publicação existente revalidada

Preview protegido:
https://dev-league-i6iho5qe7-otavio-moury-s-projects.vercel.app/dashboard

A CLI confirmou projeto `dev-league-web`, deployment
`dpl_2QL9qpzfov9TFopYVegQHcE9Nf1s`, target **preview**, estado **READY**.
O bundle real aponta para `pfyhseakxuhbcskauuii.supabase.co`, sem fixture local.
Acesso pelo OIDC temporário da CLI autenticada, restrito ao host exato do Preview.
O script encaminha as requisições reais e não fabrica respostas HTTP.
Não se criou link de compartilhamento nem se desabilitou proteção.

- Render direto e proxy Vercel: `/health` e `/health/ready` **200**.
- Catálogo, rascunhos e Education sem sessão: **401 JSON**.
- Proxy `/me` sem sessão: **401 JSON**.
- `/matchmaking/entry`: **404**, gate preservado.
- Chromium hospedado: login Standard/Education, rotas diretas e refresh,
  teclado E-mail → Senha, reduced motion e larguras 320/768/1440: **PASS**.
  Zero pageerrors; capturas desktop/mobile inspecionadas visualmente.

A primeira consulta `/health` pelo proxy expirou com ETIMEDOUT. Uma execução
manual posterior passou integralmente após comparar com Render direto. A causa
não foi estabelecida; não se atribui o timeout a cold start sem evidência.
O primeiro relatório sanitizado foi preservado junto do resultado final.

O conector Render não tinha workspace selecionado. Não foi possível reconfirmar
seu deploy/commit/plano/configuração via MCP nesta sessão. O alvo é o serviço Free
existente documentado em 53; os checks HTTP reais acima confirmam disponibilidade,
sem substituir inspeção de metadados. O feedback ao conector atingiu o limite e
não foi reenviado. Não houve deploy, reinício ou alteração de serviço.

Supabase: o histórico da aplicação confirma 0017 com checksum
`043cdadf6a84485065ef6384760f7365fc68abc9e32ff50713b3e19a82573db0`,
aplicada em 08/12/2026 23:29:44 UTC. `practice_draft` tem RLS habilitada e zero
linhas. Education conserva as contagens de 53: 2 organizações, 4 turmas,
6 atividades, 6 entregas e 6 feedbacks. Contagens não substituem regressão funcional.

## Scripts e reprodução

`standard-hosted-accounts-check.mjs` lê somente o arquivo privado indicado,
recusa permissões abertas e outros projetos, faz login real sem persistir sessão
ou imprimir Auth bodies. Se autenticar, encerra a sessão criada pelo preflight.
Produz relatório sem e-mail, senha ou token. Exit 2 significa autenticação bloqueada;
PASS de autenticação ainda não significa aceite do produto.

```sh
HOSTED_ACCOUNTS_FILE=/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env \
  npx vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/standard-hosted-accounts-check.mjs

PREVIEW_ORIGIN=https://dev-league-i6iho5qe7-otavio-moury-s-projects.vercel.app \
  npx vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/standard-hosted-readiness.mjs
```

O primeiro comando exige chave pública desse Supabase disponível no ambiente de
desenvolvimento Vercel ou fornecida localmente em VITE_SUPABASE_PUBLISHABLE_KEY.
Nesta sessão ela foi obtida pelo conector Supabase; nenhuma chave administrativa
foi utilizada. O segundo mantém compatibilidade com PREVIEW_ACCESS_FILE antigo.
Relatórios completos ficam no output ignorado; cópias sanitizadas desta execução
estão em `docs/assets/standard-hosted-recovery/`.

## Validação local

Node 26.13.0 / pnpm 11.16.0. Aviso existente: API pede Node 24.x.

| Comando/verificação | Resultado |
| --- | --- |
| `pnpm install --frozen-lockfile` | PASS, lockfile preservado |
| `pnpm --filter @devleague/web-vite test` | 28 PASS |
| `pnpm --filter @devleague/api test` | 83 PASS |
| `pnpm --filter @devleague/api... build` | PASS |
| `pnpm --filter @devleague/contracts build` | PASS |
| `pnpm --filter @devleague/web-vite build` | PASS; aviso existente de chunks Monaco |
| `pnpm lint` após build contracts | PASS |
| ESLint recomendado JS/Node/browser nos dois scripts alterados, via API ESLint | PASS, zero erros/avisos |
| `node --check` nos dois scripts | PASS |
| `node apps/web-vite/scripts/standard-browser-smoke.mjs` | PASS local, demonstração explícita, Monaco/refresh/navegação/mobile/erros/storage |
| Education product smoke | PASS local, demonstração; cópia ignorada troca apenas Chrome de sistema por Chromium instalado |
| `git diff --check` | PASS antes do commit |

A primeira execução de lint global teve 465 erros de resolução de tipos no legado
Next.js, pois contracts ainda não estava compilado no worktree recuperado. Após o
build desse pacote, passou sem alterar fontes. A tentativa de lint direto dos
scripts encontrou o ignore existente; a verificação explícita pela API ESLint usou
as regras recomendadas JS com globals Node/browser, sem mudar o config do projeto.
Não há falha nova de produto demonstrada pelos checks executados.

Integrações PostgreSQL/Redis descartáveis: NÃO EXECUTADAS, sem TEST_DATABASE_URL/
TEST_REDIS_URL utilizadas. As três falhas competitivas históricas de 52 não foram
reexecutadas nem corrigidas. Firefox/Safari/leitor de tela: NÃO EXECUTADOS.

## Bloqueios e próxima prioridade

Permanecem sem aceite real: onboarding após login, catálogo autenticado, salvar e
restaurar após refresh/logout, recuperação em outro contexto, isolamento entre
contas, conflito preservando editor e regressão autenticada professor/aluno.
Não há evidência de rascunho hospedado salvo nesta sessão.

Prioridade: criar as duas contas pelo painel, verificar login e vínculos, concluir
os casos hospedados acima e só então refinar dashboard/catálogo/mobile/sincronização
com dados reais. Salvar rascunho continua sem significar resolver desafio.

Os scripts e este registro não exigem publicação. O push desta branch não comprova
novo deploy. Reutilizar o Preview identificado para aceite; documentar/verificar
qualquer Preview futuro antes de atribuir a ele mudanças de interface.

Atualização posterior de 09/12/2026: contas criadas/confirmadas pelo proprietário;
[aceite Standard e regressão Education concluídos](55_STANDARD_HOSTED_ACCEPTANCE.md).
O bloqueio descrito acima é histórico e não representa o estado final.
