# 47 — Continuar o DevLeague em outro computador

Atualizado em 09/12/2026. Desenvolvimento Standard: **feat/standard-practice**.
Implementação aceita: **4a1008c17e077a886e4fe536aaf57c3feed0de6c**.
O handoff posterior acrescenta somente documentação e ferramentas de verificação;
confira o HEAD remoto com os comandos abaixo. Não use main ou hosting/render-pilot
para obter os refinamentos Standard.

Preview protegido da implementação:
https://dev-league-lqhv9rt7e-otavio-moury-s-projects.vercel.app/dashboard

[Publicação, evidência e marco Standard](57_STANDARD_COURSE_HANDOFF.md).
[Educação e aceite completo anterior](55_STANDARD_HOSTED_ACCEPTANCE.md).
[Refinamentos e limites](56_STANDARD_PRACTICE_REFINEMENTS.md).

## Software

Git, **Node.js 24.x** e **pnpm 11.16.0**. Neste computador o Node 26.13.0 funciona,
mas a API declara 24.x; use 24.x no curso. PowerShell com bloqueio de .ps1 pode
usar npm.cmd e pnpm.cmd, sem alterar política de execução.

```powershell
node --version
npm.cmd --version
git --version
npm.cmd install --global pnpm@11.16.0  # somente se a versão ainda não estiver instalada
pnpm.cmd --version
```

Vercel/Render CLI, Docker, PostgreSQL e credencial administrativa não são necessários
para abrir o Preview ou usar o frontend com a API hospedada.

## Primeiro: inspecionar o checkout do curso

O caminho histórico é `C:\Users\Aluno 27\NERDFUDIDO\devleague`. Este computador
não tem acesso a ele; **seu estado atual não foi inspecionado remotamente**.
Execute primeiro, sem switch, pull, reset, clean ou stash automático:

```powershell
Set-Location -LiteralPath 'C:\Users\Aluno 27\NERDFUDIDO\devleague'
git status --short --branch
git branch -avv
git remote -v
git worktree list
```

Confira que origin é OtavioNotFound/DevLeague. Se houver alterações, commits locais,
worktree existente ou dúvida, use uma pasta separada abaixo. Não descarte nada,
não copie .env de uma pasta para outra e não force atualização de branches/tags.

## Opção recomendada: clone separado

Preserva integralmente o checkout antigo, mesmo sujo:

```powershell
Set-Location -LiteralPath 'C:\Users\Aluno 27\NERDFUDIDO'
if (Test-Path -LiteralPath '.\devleague-standard-course') {
  throw 'Destino já existe. Inspecione-o; não sobrescreva.'
}
git clone --single-branch --branch feat/standard-practice https://github.com/OtavioNotFound/DevLeague.git devleague-standard-course
if ($LASTEXITCODE -ne 0) { throw 'Clone não concluído.' }
Set-Location -LiteralPath '.\devleague-standard-course'
git fetch origin --tags
if ($LASTEXITCODE -ne 0) { throw 'Fetch não concluído; confira autenticação/tags.' }
git status --short --branch
git rev-parse HEAD
git rev-parse origin/feat/standard-practice
git show --no-patch v0.2.0-standard-mvp
pnpm.cmd install --frozen-lockfile
pnpm.cmd dev:pi
```

Abra http://localhost:5173/dashboard?mode=preview para Standard demonstrativo;
http://localhost:5173/education?mode=preview para Education demonstrativo.
Esses modos são explícitos e não exigem credenciais ou banco. Standard demonstrativo
salva somente no navegador; não é prova de sincronização de conta.

## Alternativa: worktree novo no clone existente

Após a inspeção anterior e confirmação do origin, isto evita trocar a branch antiga:

```powershell
Set-Location -LiteralPath 'C:\Users\Aluno 27\NERDFUDIDO\devleague'
$repoOrigin = git remote get-url origin
if ($repoOrigin -notin @('https://github.com/OtavioNotFound/DevLeague.git', 'git@github.com:OtavioNotFound/DevLeague.git')) {
  throw 'Origin diferente do esperado. Confira antes de continuar.'
}
git fetch origin --prune --tags
if ($LASTEXITCODE -ne 0) { throw 'Fetch falhou. Não avance.' }
git fetch origin refs/heads/feat/standard-practice:refs/remotes/origin/feat/standard-practice
if ($LASTEXITCODE -ne 0) { throw 'Branch remota não recuperada. Não avance.' }
git log --oneline --left-right HEAD...origin/feat/standard-practice
if (Test-Path -LiteralPath '..\devleague-standard-course') {
  throw 'Destino já existe. Inspecione-o; não sobrescreva.'
}
git worktree add -b course/standard-20261209 '..\devleague-standard-course' origin/feat/standard-practice
if ($LASTEXITCODE -ne 0) { throw 'Worktree não criado. Não altere o checkout antigo.' }
Set-Location -LiteralPath '..\devleague-standard-course'
git status --short --branch
git rev-parse HEAD
pnpm.cmd install --frozen-lockfile
pnpm.cmd dev:pi
```

Se o clone antigo foi feito com --single-branch, pode ser necessário buscar a branch
explicitamente antes do worktree:

```powershell
git fetch origin refs/heads/feat/standard-practice:refs/remotes/origin/feat/standard-practice
```

Se a branch local course/standard-20261209 já existir, o comando falha sem substituí-la.
Inspecione antes de escolher outro nome. Não execute switch/pull sobre alterações
locais. Um checkout limpo também pode ter commits não enviados: confira divergência,
reflog e worktrees antes de decidir atualizá-lo. O worktree separado é suficiente.

## Modo conectado: recriar somente configuração pública

O Preview acima já usa os serviços de desenvolvimento e exige acesso Vercel da
conta autorizada, além do login DevLeague. Não copie sessões/tokens deste computador.
Para Vite local, preserve qualquer .env.local existente:

```powershell
if (-not (Test-Path -LiteralPath 'apps\web-vite\.env.local')) {
  Copy-Item 'apps\web-vite\public-config.example' 'apps\web-vite\.env.local'
}
notepad 'apps\web-vite\.env.local'
```

Preencha localmente:

```dotenv
VITE_SUPABASE_URL=https://pfyhseakxuhbcskauuii.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<chave-publishable-publica-do-projeto-de-desenvolvimento>
VITE_API_BASE_URL=/api/v1
VITE_AUTH_FIXTURE_MODE=false
PI_API_PROXY_TARGET=https://devleague-api-pilot.onrender.com
```

A chave publishable é pública e pode ser obtida no painel do projeto autorizado.
Nunca usar service_role, sb_secret_, senha do banco ou tokens nesse arquivo.
Inicie o Vite com essa configuração; se já houver um processo usando outra config,
use um novo terminal/porta após conferir os processos, sem reinício automático.

```powershell
$env:PI_API_PROXY_TARGET = 'https://devleague-api-pilot.onrender.com'
pnpm.cmd dev:pi
```

Abra http://localhost:5173/dashboard ou /practice; Education em /education.
Entre com a conta adulta dedicada usando o mecanismo privado autorizado. O arquivo
local de senhas deste computador **não está no Git**. Não peça senhas no chat, não
recrie usuários, não redefina senhas e não refaça os vínculos Education já existentes.
Se as credenciais não estiverem disponíveis com segurança no curso, use o modo
demonstrativo e registre a limitação. O frontend não exige acesso ao banco.

## Verificação e continuidade

```powershell
pnpm.cmd --filter @devleague/web-vite test
pnpm.cmd --filter @devleague/web-vite build
pnpm.cmd exec eslint apps/web-vite/src --max-warnings=0
git diff --check
git status --short --branch
```

Antes de enviar mudanças, revise o diff e os arquivos selecionados, sem .env,
sessões, tokens ou senhas. Não enviar automaticamente mudanças antigas do curso.
Sem merge em main, force-push, promoção a produção ou criação de serviços pagos.

O marco Education **v0.1.0-education-mvp** permanece em
7456309a04c1b9521c001fb49313e942ea193a8c. O marco Standard e o deployment têm a
revisão de implementação fixa indicada no documento 57; a branch poderá avançar
com documentação. Um push não comprova que o novo HEAD esteja implantado.

O backend Render já passou no aceite; **não fazer deploy, migrations ou ajustes
Supabase para simplesmente trocar de computador**. Configuração Session pooler,
0017, organizações e vínculos estão preservados. Backend local/fixture descartável
é opcional e está documentado em 35/52; não apontar scripts de fixture ao banco remoto.

O bridge privado não é necessário para este handoff e não foi iniciado/reiniciado.
Se for usado futuramente, requer inspeção e autorização próprias; não transportar
state/, locks, config.json, logins de gh/Codex, autenticação Vercel ou .env.

Próxima tarefa: revisão de uso no curso sobre o marco Standard publicado, preservando
a separação entre texto salvo e desafio resolvido. Sem trilhas, ranking, execução
ou funcionalidades novas aprovadas por este handoff.
