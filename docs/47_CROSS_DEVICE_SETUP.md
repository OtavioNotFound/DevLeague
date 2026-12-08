# 47 — Continuar o DevLeague em outro computador

Atualizado em 08/12/2026. Use este documento para retomar o projeto sem copiar
arquivos privados desta máquina. A branch principal de desenvolvimento do PI é
`hosting/render-pilot`; `main` permanece a base original e não contém todo o
MVP acumulado.

## Software necessário

- Git.
- Node.js 24.x (LTS) e npm.
- pnpm 11.16.0.
- Windows 11 com PowerShell ou Linux/macOS com terminal.
- Opcional: Docker Desktop/Engine para o backend de demonstração local com
  PostgreSQL descartável.
- Opcional para automação: GitHub CLI (`gh`) e Codex CLI instalados pelas fontes
  oficiais. Vercel/Render CLI não são necessários para executar o frontend.

Confirme as versões:

```sh
node --version
pnpm --version
git --version
```

Instale pnpm se necessário: `npm install --global pnpm@11.16.0`.

## Clonar o código certo

O trabalho acumulado e a hospedagem estão nesta branch. Não comece por `main`:

```sh
git clone --single-branch --branch hosting/render-pilot https://github.com/OtavioNotFound/DevLeague.git DevLeague
cd DevLeague
pnpm install --frozen-lockfile
```

No PowerShell, os mesmos comandos funcionam. Se o repositório for privado para
sua conta, autentique `gh` antes ou use Git Credential Manager para o HTTPS.

## Abrir o frontend

Inicie somente o Vite:

```sh
pnpm dev:pi
```

Abra `http://localhost:5173/education`. Para uma demonstração local sem banco,
clique em **Prévia em memória**. Ela usa dados de exemplo no navegador, não faz
login nem persiste; ao atualizar a página, a demonstração reinicia.

Para abrir a API hospedada pelo proxy local do Vite, configure o destino antes
de iniciar. A configuração usa apenas a URL pública do serviço:

Linux/macOS:

```sh
PI_API_PROXY_TARGET=https://devleague-api-pilot.onrender.com pnpm dev:pi
```

PowerShell:

```powershell
$env:PI_API_PROXY_TARGET = "https://devleague-api-pilot.onrender.com"
pnpm dev:pi
```

A integração hospedada está operacional. A verificação de encerramento encontrou
health 200, readiness PostgreSQL 200 e /me sem token 401. O problema anterior da
conexão direta foi resolvido com a Session pooler do projeto Supabase existente.
A demonstração em memória continua independente dessa infraestrutura.

## Supabase sem expor credenciais

Para usar autenticação Supabase no Vite, copie
`apps/web-vite/public-config.example` para `apps/web-vite/.env.local` e preencha
somente `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores do
projeto **de desenvolvimento**. Essas duas variáveis são públicas e aparecem
no bundle do navegador. Nunca use `service_role`, `sb_secret_` ou chave privada
nesse arquivo.

Segredos de servidor, como `DATABASE_URL`, ficam somente no `.env` local
ignorado pelo Git ou no painel Environment do serviço Render. Para o Render,
copie no painel Supabase **Connect → Session pooler** e use essa URL em
`DATABASE_URL`; não invente o host nem reutilize senha de produção. No Render,
salve com **Save and Deploy**. A Session pooler está configurada no piloto e a prontidão foi restaurada para 200. Rotacione a senha temporária quando o
teste terminar. Mais detalhes em [hospedagem](./46_RENDER_VITE_HOSTING.md).

Não cole tokens, senhas, arquivos `.env` ou URLs de conexão em issues, mensagens
ou commits. `.env*`, `config.json` e `state/` devem permanecer ignorados.

## Backend local (opcional)

O backend completo usa NestJS, PostgreSQL e Supabase Auth. Para prepará-lo,
copie `.env.example` para `.env` e configure um **banco local de desenvolvimento**
e as variáveis de auth do projeto Supabase de desenvolvimento. Não use o banco
de produção. O backend usa a porta `3001` por padrão:

```sh
pnpm --filter @devleague/api... build
pnpm dev:api
```

Para apontar o Vite ao backend local, deixe `PI_API_PROXY_TARGET` sem definir;
esse é o destino padrão `http://127.0.0.1:3001`. Migrações são uma ação local
explícita (`pnpm db:migrate`); revise o banco-alvo e os arquivos de migration
antes de executá-las. Testes de integração exigem URLs de bancos descartáveis
em `TEST_DATABASE_URL`/`TEST_REDIS_URL`; sem elas, são SKIP, nunca PASS.

### Demonstração local completa com dados sintéticos

Se Docker estiver instalado, crie um banco descartável preso ao loopback local
(a senha abaixo é apenas um exemplo local, não reutilize em nenhum serviço):

```sh
docker volume create devleague-pi-pgdata
docker run --name devleague-pi-postgres -e POSTGRES_USER=pi_test -e POSTGRES_PASSWORD=local-only-not-a-real-secret -e POSTGRES_DB=devleague_pi_test -p 127.0.0.1:55432:5432 -v devleague-pi-pgdata:/var/lib/postgresql/data -d postgres:17
```

Em outro terminal, gere os artefatos da API e inicie o fixture com essa URL
local. Ele usa identidades sintéticas de professor/aluno, issuer JWT temporário
e migrations somente nesse banco descartável.

Linux/macOS:

```sh
pnpm --filter @devleague/api... build
TEST_DATABASE_URL=postgresql://pi_test:local-only-not-a-real-secret@127.0.0.1:55432/devleague_pi_test pnpm dev:pi:fixture
```

PowerShell:

```powershell
pnpm --filter @devleague/api... build
$env:TEST_DATABASE_URL = "postgresql://pi_test:local-only-not-a-real-secret@127.0.0.1:55432/devleague_pi_test"
pnpm dev:pi:fixture
```

Abra a URL local impressa pelo fixture. Ele mostra as contas de teste; não use
contas reais. Para parar, `Ctrl+C`; para desligar o PostgreSQL:
`docker stop devleague-pi-postgres`. O volume permanece no computador.

## Reinstalar o bridge privado e Codex

Clone o repositório privado em uma pasta irmã de `DevLeague`:

```sh
git clone https://github.com/OtavioNotFound/devleague-agent-bridge.git
cd devleague-agent-bridge
pnpm install --frozen-lockfile
```

Autentique-se no próprio computador novo, sem copiar arquivos de credenciais da
máquina antiga:

```sh
gh auth login
codex login
gh auth status
codex login status
```

Crie a configuração privada da instalação:

```sh
cp config.example.json config.json
```

No Windows PowerShell, use `Copy-Item config.example.json config.json`. Edite
`config.json` localmente e ajuste:

- `targetRepo`: caminho absoluto da pasta clonada `DevLeague`.
- `baseRef`: `hosting/render-pilot`, para novos worktrees começarem no MVP
  acumulado, não no `main` antigo.
- `coordinatorMinIssue`: `12`, pois as issues DLB-1 a DLB-11 já existem; não
  reabra tarefas antigas para simular continuidade.
- `enableImplementation`: mantenha `false` até completar o dry-run; então
  habilite localmente se decidir iniciar a automação.

`config.json` e `state/` são locais e ignorados. O bridge gera novos checkpoints
e worktrees. Não copie `state/`, a sessão anterior, locks, relatórios privados,
configuração do Codex, tokens de `gh`, `.env` ou banco PostgreSQL antigo. A
sessão anterior está parada e sua autorização de oito horas expirou; uma
eventual nova sessão precisa ser iniciada explicitamente. Use uma única máquina
como dona da fila.

Valide antes de iniciar qualquer sessão:

```sh
pnpm test
pnpm run autonomous:dry-run
pnpm run autonomous:status
```

Quando estiver pronto para iniciar uma nova janela autorizada, use os comandos
documentados em [AUTONOMOUS.md](https://github.com/OtavioNotFound/devleague-agent-bridge/blob/main/AUTONOMOUS.md)
no clone local do bridge. A revisão de GitHub não agenda implementação concorrente.

## Salvar alterações na branch de desenvolvimento

Confira sempre a branch antes de editar:

```sh
git status --short --branch
git switch hosting/render-pilot
```

Depois de revisar o diff e garantir que nenhum segredo foi adicionado:

```sh
git add <arquivos-revisados>
git diff --cached --check
git diff --cached
git commit -m "Descreva a mudança"
git push origin hosting/render-pilot
```

Não faça merge para `main`, não use force-push e não publique em produção.

## Resolução de problemas

- **Vite abre, mas o fluxo conectado falha:** confirme a URL pública do Preview
  ou `PI_API_PROXY_TARGET`. A verificação atual de readiness é 200. Caso volte a falhar, consulte o status e preserve a conexão Session pooler existente.
- **Porta já ocupada:** encerre o servidor anterior ou escolha outra porta
  local; não exponha PostgreSQL na rede pública.
- **pnpm/Node incompatíveis:** confirme Node 24.x e pnpm 11.16.0, feche o
  terminal e abra novamente após instalar pnpm.
- **GitHub bloqueia clone/push:** use `gh auth login` ou Git Credential
  Manager e confirme acesso ao repo privado do bridge.
- **Windows:** rode comandos PowerShell; defina variáveis com `$env:NOME =
  "valor"`. Use Docker Desktop iniciado para o fixture PostgreSQL.
- **Linux:** confira permissão de execução do Docker ou use a prévia em memória
  sem PostgreSQL. Mantenha banco e serviço vinculados a `127.0.0.1`.
- **Autonomous dry-run falha:** confira `gh auth status`, `codex login status`,
  visibilidade privada do repo, `targetRepo`, `baseRef` e versão compatível do
  Codex CLI. Não copie o login da máquina antiga.

## Estado hospedado e marco Education

O marco v0.1.0-education-mvp aponta para 7456309a04c1b9521c001fb49313e942ea193a8c.
O tag anotado foi publicado no GitHub e preserva o primeiro MVP Education funcional.
O piloto é de desenvolvimento com perfis adultos sintéticos. Sua validação e suas
limitações estão em docs/50_EDUCATION_REAL_HOSTED_VALIDATION.md.

O frontend de hosting/render-pilot é publicado automaticamente como Preview protegido
no projeto Vercel dev-league-web. Endereço estável da branch

https://dev-league-web-git-hosting-render-pilot-otavio-moury-s-projects.vercel.app/education

Snapshot do marco já publicado

https://dev-league-plcufx72s-otavio-moury-s-projects.vercel.app/education

Render existente https://devleague-api-pilot.onrender.com. Saúde e PostgreSQL
retornam 200 e o endpoint de identidade sem sessão retorna 401. O backend não exige
novo deploy para atualizar documentação ou frontend. Vercel mantém o rewrite da API.

## Retomada rápida em casa

Com Node 24.x e pnpm 11.16.0, em um diretório de sua escolha

```sh
git clone --single-branch --branch hosting/render-pilot https://github.com/OtavioNotFound/DevLeague.git devleague
cd devleague
git fetch origin --tags
pnpm install --filter devleague --filter @devleague/web-vite... --frozen-lockfile
pnpm dev:pi
```

Abra http://localhost:5173/education?mode=preview. Essa opção funciona sem credenciais.
Se a pasta já existir, confira git status antes de atualizar. Com o checkout limpo

```sh
git switch hosting/render-pilot
git pull --ff-only origin hosting/render-pilot
git fetch origin --tags
pnpm install --filter devleague --filter @devleague/web-vite... --frozen-lockfile
pnpm dev:pi
```

Para o ambiente conectado, crie apps/web-vite/.env.local a partir de public-config.example
somente se o arquivo ainda não existir. Preencha a URL e a chave publishable públicas
do projeto Supabase DevLeague. Defina VITE_API_BASE_URL=/api/v1,
VITE_AUTH_FIXTURE_MODE=false e PI_API_PROXY_TARGET=https://devleague-api-pilot.onrender.com.
O Vite lê esse destino do arquivo local. Reinicie o Vite uma vez após a configuração,
se necessário. Credenciais de banco e chave administrativa não são necessárias para
usar o frontend com a API hospedada.

Para validar alterações locais

```sh
pnpm --filter @devleague/web-vite build
pnpm --filter @devleague/web-vite test
pnpm exec eslint apps/web-vite/src --max-warnings=0
```

Consulte git rev-parse origin/hosting/render-pilot após fetch para obter o commit
remoto mais recente. O commit deste handoff avança a documentação além do marco.
Para inspecionar o marco recuperável, use git show v0.1.0-education-mvp.

O computador acadêmico mantém repositórios, dependências, ferramentas e configuração.
Apenas a chave administrativa temporária foi removida do .env local. Revogue-a no
Supabase. Rotacione a senha temporária do banco de forma coordenada com Render e os
ambientes locais. Não copie autenticação, sessões ou credenciais para o Git.

O bridge não foi encontrado na pasta NERDFUDIDO/devleague-agent-bridge ao encerrar.
O repositório privado continua disponível para clone separado e configuração local,
conforme as instruções anteriores. Nenhuma sessão autônoma foi iniciada.

A próxima sessão prioriza DevLeague Standard MVP, começando pelo escopo do dashboard
individual, catálogo, workspace Monaco, trilhas, projetos independentes, progresso e
perfil. Arena permanece secundária. Esses recursos ainda não foram implementados
nesta sessão de handoff. Preserve o marco Education antes de iniciar esse trabalho.

## Snapshot da conferência de encerramento

Commit remoto conferido antes deste registro 6af8f59d95085db85b8e82a9381a349016a3b438.
Preview conferido
https://dev-league-hwftn16cy-otavio-moury-s-projects.vercel.app/education

A URL estável da branch acima acompanha também os commits posteriores de documentação.
As rotas, o proxy e o login de leitura foram aprovados. Consulte o registro sanitizado
em docs/assets/education/handoff-report.json. Nenhuma alteração de aplicação ocorreu
nestes commits de handoff.

No PowerShell com bloqueio de scripts .ps1, use pnpm.cmd nos comandos equivalentes.
Isso dispensa mudanças de política de execução. Se precisar instalar o gerenciador
em casa, use a versão fixada npm install --global pnpm@11.16.0.
