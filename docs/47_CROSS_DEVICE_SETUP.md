# 47 — Retomada segura entre Windows e Linux

## Vigente — voltar ao Linux em 10/12/2026

**Não redesenhar.** Standard 66/67 aprovado para 11/12. Handoff completo:
[70 — encerramento e apresentação](70_END_OF_DAY_LINUX_HANDOFF.md).
Worktree permanente: **`~/.codes/NERDFUDIDO/devleague-standard`**.
Branch **`feat/standard-practice`**. Código aprovado **`d26f19e`**;
base documental `21eecd7`; confira o HEAD final remoto nos comandos abaixo.
Preview novo READY: https://dev-league-mwf4ihw4j-otavio-moury-s-projects.vercel.app/home, commit `b99e4b312d923e36458ce28daabf1d00efba86e3`. O commit documental final é posterior, com o mesmo código de aplicação; confira o HEAD remoto e os resultados no 70.

### Inspeção e recuperação no checkout existente

Não crie clone nem reinstale ferramentas se o worktree já existir. Execute no Bash:

```bash
cd "$HOME/.codes/NERDFUDIDO/devleague-standard"
git status --short --branch
git remote -v
git branch -avv
git worktree list
git log -5 --oneline
git fetch origin --tags
git rev-parse origin/feat/standard-practice
git log --oneline --left-right HEAD...origin/feat/standard-practice
```

Origin esperado: `https://github.com/OtavioNotFound/DevLeague.git` ou SSH equivalente.
Não altere origin automaticamente se for diferente. Atualize somente se não houver
arquivos modificados/não rastreados nem commits locais exclusivos:

```bash
resume_devleague() {
  cd "$HOME/.codes/NERDFUDIDO/devleague-standard" || return 1
  test -z "$(git status --porcelain)" || {
    printf '%s\n' 'Checkout com alterações: preserve e use o worktree separado abaixo.'
    return 1
  }
  test "$(git rev-list --count origin/feat/standard-practice..HEAD)" = 0 || {
    printf '%s\n' 'Há commits locais exclusivos: não sobrescrever; use outro worktree.'
    return 1
  }
  if git show-ref --verify --quiet refs/heads/feat/standard-practice; then
    git switch feat/standard-practice || return 1
  else
    git switch --create feat/standard-practice --track origin/feat/standard-practice || return 1
  fi
  git merge --ff-only origin/feat/standard-practice || return 1
  test "$(git rev-parse HEAD)" = "$(git rev-parse origin/feat/standard-practice)" || return 1
  git status --short --branch
}
resume_devleague
```

Se a branch existente não puder avançar por fast-forward ou estiver aberta em outro
worktree, pare. Não resetar, stash automático, apagar, forçar push ou mexer em main.

### Se houver trabalho local ou divergência

Preserve o worktree permanente exatamente como está. Este caminho novo e único usa
o mesmo repositório/cache Git; checkout destacado serve para apresentar o snapshot:

```bash
cd "$HOME/.codes/NERDFUDIDO/devleague-standard"
recovery_path=$(mktemp -d "$HOME/.codes/NERDFUDIDO/devleague-presentation-XXXXXXXX")
git worktree add --detach "$recovery_path" origin/feat/standard-practice
cd "$recovery_path"
git status --short --branch
git rev-parse HEAD
```

Não copie `.env` automaticamente. Preserve o arquivo do worktree original; use
valores públicos autorizados pelo mecanismo privado existente ou demo explícita.
Um worktree novo pode precisar das dependências já em cache, sempre com lockfile congelado.

### Tooling, dependências e startup

```bash
date -u
node --version
pnpm --version
# Node 24.x; pnpm 11.16.0. Reutilize a instalação existente.
# Execute somente se Vite/dependências estiverem ausentes:
if [ ! -x apps/web-vite/node_modules/.bin/vite ]; then
  pnpm install --filter '@devleague/web-vite...' --frozen-lockfile
fi
pnpm --filter @devleague/web-vite dev --host 127.0.0.1
```

Vite usa porta **5173** com strictPort. Se já houver servidor correto, reutilize-o;
se houver conflito, identifique o processo sem encerrar outros trabalhos.
Abra **http://127.0.0.1:5173/home** ou o fallback
**http://127.0.0.1:5173/home?mode=preview**. Não iniciar Next.js, migrations ou fixture.
Em outro terminal, confira o proxy existente:

```bash
curl --fail --max-time 90 http://127.0.0.1:5173/api/v1/health
curl --fail --max-time 90 http://127.0.0.1:5173/api/v1/health/ready
```

API Render existente: `https://devleague-api-pilot.onrender.com`; health/readiness
200 com PostgreSQL ready também no novo Preview desta rodada; autenticação, Standard e regressão Education PASS com hora correta somente no Playwright. Resultados no 70.
Não alterar hospedagem para acordar serviço Free. Preserve `.env.local` existente.

### Configuração e fallback

Nomes públicos: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
`VITE_API_BASE_URL`, `VITE_AUTH_FIXTURE_MODE`; proxy Vite: `PI_API_PROXY_TARGET`.
Template: `apps/web-vite/public-config.example`. Fixture mode desativado para modo
conectado real. Nunca usar service role, senha de banco ou token privado no frontend.
Credenciais sintéticas de teste, se disponíveis, continuam no arquivo privado
`~/.config/devleague/hosted-pilot-accounts.env`: `TEST_TEACHER_EMAIL`,
`TEST_TEACHER_PASSWORD`, `TEST_STUDENT_EMAIL`, `TEST_STUDENT_PASSWORD`.

Preview anterior preservado como fallback:
https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home.
**Preview protegido atual:** https://dev-league-mwf4ihw4j-otavio-moury-s-projects.vercel.app/home (`b99e4b3`).
Resultados, fallback e HEAD documental: [70](70_END_OF_DAY_LINUX_HANDOFF.md).
Login Vercel autorizado/conector e login DevLeague são barreiras distintas.
Nenhum link com credenciais deve ser colocado no Git ou enviado no chat.

Sem rede/contas, use `?mode=preview` em `/home`, `/practice`, `/arena`,
`/community`, `/education`. Arena/Comunidade são demos; Standard não executa código.
Education demo reinicia no refresh; não recarregue entre envio e avaliação.
No Windows, +3h exigiu offset somente no Playwright; não copie esse offset ao Linux.
Roteiro de cinco minutos e limites: [70](70_END_OF_DAY_LINUX_HANDOFF.md),
discussão sintética: [69](69_PRESENTATION_DEMO_DATA.md).

## Histórico — instruções anteriores para o Windows

Os SHAs/URLs abaixo descrevem rodadas anteriores. Para a próxima sessão use a
seção Linux acima e o handoff 70. Os arquivos/ferramentas Windows foram preservados.

> Checkpoint de apresentação aprovado e handoff ChatGPT: [68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). Roteiro vigente e discussões sintéticas isoladas: [69](69_PRESENTATION_DEMO_DATA.md).

> Checkout Windows efetivamente recuperado em 10/12: HEAD `20a2847`, Vite em
> `http://127.0.0.1:5173/`. **Hora do Windows três horas adiantada; sincronização
> exige administrador.** Ver [65 — resultados e ambiente real do curso](65_COURSE_RECOVERY_2026_12_10.md)
> antes de repetir o setup abaixo. pnpm já existe; não reinstalar ferramentas.

Atualizado em 10/12/2026. Branch **`feat/standard-practice`**.
Aplicação implantada **`c1f960da321c9b567f0e5f1d0dfe85a00a9e231d`**.
O HEAD pode conter um handoff posterior sem mudança de aplicação; confira o remoto.
Estado e resultados desta rodada: [64 — pilares de Standard](64_STANDARD_PILLARS.md).

## Acesso recomendado: Preview hospedado

**https://dev-league-5l5zs5kmd-otavio-moury-s-projects.vercel.app/home**

Não depende de este computador de casa continuar ligado. O frontend, os assets e
os serviços de desenvolvimento já estão hospedados. Não fazer deploy de backend,
migration, mudança de gates, rotação de credenciais ou nova configuração para
simplesmente continuar no curso.

Há dois acessos distintos:

1. **Proteção Vercel:** entrar pela conta Vercel já autorizada para o projeto
   `dev-league-web` da equipe `otavio-moury-s-projects`. Sem essa autorização, o
   Preview redireciona para a proteção. Mantê-la habilitada; não criar bypass público.
2. **Login DevLeague:** depois de passar pela Vercel, usar a conta DevLeague adulta
   já existente, pelo mecanismo privado autorizado. Não copiar sessão, redefinir
   senhas, criar novos usuários ou alterar vínculos de turma para este handoff.

A landing `/` é pública dentro do produto, mas também está sob a proteção do
Preview. `/home`, `/practice`, `/collections`, `/arena`, `/community`, `/profile`
e `/education` são os destinos da aplicação. Demos deliberadas usam
`/arena?mode=preview` e `/community?mode=preview`; não são multiplayer ou social
conectado. A proteção Vercel continua valendo nessas URLs.

## Inspecionar o checkout existente antes de atualizar

Pasta solicitada: **`C:\Users\Aluno 27\NERDFUDIDO\devleague`**.
O estado desse computador não foi inspecionado desta máquina. No PowerShell:

```powershell
Set-Location -LiteralPath 'C:\Users\Aluno 27\NERDFUDIDO\devleague'
git status --short --branch
git branch -avv
git remote -v
git worktree list
git log -5 --oneline
```

Confirme o origin e faça fetch da branch, sem trocar arquivos de trabalho:

```powershell
$repoOrigin = git remote get-url origin
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível ler origin.' }
if ($repoOrigin -notin @('https://github.com/OtavioNotFound/DevLeague.git', 'git@github.com:OtavioNotFound/DevLeague.git')) {
  throw 'Origin diferente do esperado. Não prossiga sem conferir.'
}
git fetch origin refs/heads/feat/standard-practice:refs/remotes/origin/feat/standard-practice
if ($LASTEXITCODE -ne 0) { throw 'Fetch falhou. Não altere o checkout.' }
git log --oneline --left-right HEAD...origin/feat/standard-practice
git rev-parse origin/feat/standard-practice
```

Atualize **no mesmo diretório somente se já estiver na feature branch e sem
alterações**, incluindo arquivos não rastreados. O comando ff-only não sobrescreve
commits locais divergentes:

```powershell
$localChanges = git status --porcelain
if ($localChanges) { throw 'Há trabalho local. Preserve-o e use o clone separado abaixo.' }
$currentBranch = git branch --show-current
if ($currentBranch -ne 'feat/standard-practice') {
  throw 'Outra branch está ativa. Preserve-a e use o clone separado abaixo.'
}
$localAhead = git rev-list --count origin/feat/standard-practice..HEAD
if ([int]$localAhead -gt 0) { throw 'Há commits locais não presentes na branch remota. Preserve-os e use o clone separado.' }
git merge --ff-only origin/feat/standard-practice
if ($LASTEXITCODE -ne 0) { throw 'Atualização não é fast-forward. Preserve os commits locais e use o clone separado.' }
git status --short --branch
git log -3 --oneline
git rev-parse HEAD
```

Não usar `reset --hard`, `clean`, stash automático, force push, merge em main ou
alterações de tags. Não enviar alterações antigas do curso como parte desta tarefa.

## Se houver alterações, outra branch ou divergência: clone separado

Isto deixa intacta a pasta `devleague` original:

```powershell
Set-Location -LiteralPath 'C:\Users\Aluno 27\NERDFUDIDO'
if (Test-Path -LiteralPath '.\devleague-standard-course') {
  throw 'A pasta alternativa já existe. Inspecione-a; não sobrescreva.'
}
git clone --single-branch --branch feat/standard-practice https://github.com/OtavioNotFound/DevLeague.git devleague-standard-course
if ($LASTEXITCODE -ne 0) { throw 'Clone falhou. Use o Preview; não altere a pasta original.' }
Set-Location -LiteralPath '.\devleague-standard-course'
git status --short --branch
git log -3 --oneline
```

## Iniciar localmente no Windows, se precisar

O **Preview é a primeira opção**. Para desenvolvimento local: Git, Node **24.x**
e pnpm **11.16.0**. Os comandos `.cmd` funcionam no PowerShell sem alterar a política
para scripts `.ps1`. Verifique as versões; instale pnpm somente se necessário e
permitido no computador do curso.

```powershell
node --version
npm.cmd --version
pnpm.cmd --version
# Somente se pnpm ainda não estiver instalado:
# npm.cmd install --global pnpm@11.16.0
pnpm.cmd install --frozen-lockfile --filter '@devleague/web-vite...'
if ($LASTEXITCODE -ne 0) { throw 'Dependências não instaladas. Não avance.' }
pnpm.cmd dev:pi
```

Startup existente: `dev:pi` inicia Vite em **http://localhost:5173/**.
Sem configuração de conta, use `/home?mode=preview`, `/practice?mode=preview`,
`/arena?mode=preview`, `/community?mode=preview` ou `/education?mode=preview`.
Isso demonstra a interface; não comprova integração nem permite conversa social
entre contas reais. Comunidade demo persiste somente no mesmo perfil/origem do
navegador; outra origem ou computador começa vazio.

Para o modo conectado local, preserve qualquer `.env.local` existente. Os nomes
necessários são `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
`VITE_API_BASE_URL`, `VITE_AUTH_FIXTURE_MODE` e `PI_API_PROXY_TARGET`.
Use somente valores públicos autorizados e o mecanismo seguro já existente.
O template versionado é `apps/web-vite/public-config.example`; não substitua uma
configuração existente nem transporte arquivos privados automaticamente.
Nunca colocar service role, segredo Supabase, senha de banco ou token no frontend.

## Localização de origem e dados privados

Pasta de casa: `/home/otavionotfound/.codes/NERDFUDIDO/devleague-standard`.
Configuração privada existente, **fora do Git**:

- `/home/otavionotfound/.codes/NERDFUDIDO/devleague-standard/apps/web-vite/.env.local`
- `/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env`

Esses caminhos são referências operacionais; seus conteúdos, sessões, tokens,
dependências e traces privados não foram enviados. Não usar o arquivo de teste
como instrução para copiar senhas a um computador compartilhado. Sem credenciais
seguras no curso, usar somente as demonstrações e registrar a limitação.

Main, tags de marcos e configuração privada permanecem preservados. O frontend
local de casa é conveniência; o Preview e o Git remoto são a continuidade segura.
