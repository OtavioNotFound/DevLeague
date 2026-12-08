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

O modo conectado ainda depende da prontidão do banco no Render. Enquanto
`/api/v1/health/ready` retornar 503, a interface conectada não consegue
completar o fluxo. Use a prévia em memória para apresentar a UI; identifique-a
como demonstração, sem alegar autenticação ou persistência.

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
salve com **Save and Deploy**. O endpoint direto do banco está falhando neste
piloto; a prontidão atual ainda é 503. Rotacione a senha temporária quando o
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
  ou `PI_API_PROXY_TARGET`; a readiness do Render continua 503 até corrigir
  `DATABASE_URL` com a Session pooler do Supabase.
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

## Estado hospedado

No último teste, o Preview Vercel protegido serviu a SPA e `/education` com HTTP
200. O Render respondeu liveness 200 e autenticou corretamente a negação sem
token (401), mas readiness PostgreSQL permaneceu em 503. Nenhuma validação
Education persistente autenticada foi declarada concluída.
