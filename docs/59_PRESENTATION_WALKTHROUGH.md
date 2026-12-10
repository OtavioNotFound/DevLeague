# 59 — Roteiro de apresentação, fallback e retomada

> Checkpoint de apresentação aprovado e handoff ChatGPT: [68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). Roteiro vigente e discussões sintéticas isoladas: [69](69_PRESENTATION_DEMO_DATA.md).

> Roteiro vigente: [67 — checklist de apresentação, recursos reais e demonstrações](67_STANDARD_PRESENTATION_POLISH.md#checklist-de-apresentação--cerca-de-cinco-minutos).
> Recuperação real do curso, validações e bloqueio de horário do Windows:
> [65](65_COURSE_RECOVERY_2026_12_10.md). Os detalhes das rodadas anteriores abaixo
> são históricos; não restaurar o hub/tiles ou a home mista.

> Atualização vigente — rodada 62: comece pelo site público em `/`. O hub Standard em `/home` é exclusivo de prática; Education tem seu próprio painel de turma. Use o switcher Standard / Education, mantendo a mesma conta. Não apresente a antiga home mista. [Novo Preview, capturas e testes reais](62_DISTINCT_PRODUCT_WORKSPACES.md).

Primeira apresentação: **11/12/2026**, cerca de cinco minutos.
Entrega acadêmica final: **18/12/2026**.

## Preparar antes de apresentar

Abra o frontend e confira health/readiness antes da chegada do público. O Render
Free pode demorar a responder após inatividade. Use somente contas adultas sintéticas
dedicadas, em dois perfis/contextos de navegador separados: professor e aluno.
Não compartilhe senhas no projetor, chat, Git, capturas ou roteiro.

No modo conectado, confirme os vínculos no Education e escolha uma turma pequena
de demonstração. Prefira deixar uma atividade e entrega já disponíveis para revisão;
não dependa de preencher todos os requisitos de um projeto ao vivo. Para apresentar
uma criação, mostre o formulário e seus passos; publicação e avaliação são ações
explícitas do professor. O menu de perfil fictício só existe na demonstração.

## Jornada de cinco minutos

| Tempo | Ação e fala sugerida |
| --- | --- |
| 0:00–0:35 | Entre no DevLeague e abra **Início** (`/home`). “Este é meu espaço de prática: posso começar um desafio ou retomar um rascunho.” Mostre a ação principal, as prévias por tema e o trabalho recente. |
| 0:35–1:15 | Abra **Desafios**. Use busca ou dificuldade e escolha um problema. Mostre enunciado, exemplos e restrições. “Aqui eu pratico por conta própria, sem misturar os trabalhos da turma.” |
| 1:15–2:00 | Ative **Usar Monaco**, edite uma linha, salve e confira a confirmação. Volte a **Início**, retome o rascunho e recarregue. “Salvar guarda o código; este MVP não o executa nem atribui aprovação.” |
| 2:00–2:40 | Use o switcher para **Education** como professor. Mostre o contexto da turma, **Ver alunos**, o inbox por atividade e **Criar atividade**: Atividade → Conteúdo → Avaliação. Explique que requisitos, rubrica e publicação orientam o aluno. Use a atividade preparada para seguir sem demora. |
| 2:40–3:35 | No navegador do aluno, abra a turma/atividade, leia requisitos e prazo. Edite a solução, salve e envie. Mostre “Solução entregue”. Para projeto, a entrega é referência e progresso declarado; não existe clone ou execução do repositório. |
| 3:35–4:35 | No professor, abra **Entregas e feedback**, selecione a entrega, atribua pontos na rubrica e salve o feedback privado. Mostre que ainda não aparece ao aluno; publique explicitamente. |
| 4:35–5:00 | No aluno, atualize para recuperar nota e feedback. “A avaliação pertence à atividade e foi feita por uma pessoa. O mesmo acesso conecta prática e turma, com permissões diferentes.” |

Se a conta tiver somente um papel, não simule uma troca de permissão. Use o segundo
contexto com a conta autorizada ou anuncie a mudança para demonstração fictícia.

## Fallback sem internet ou backend

Com o Vite já instalado, abra `http://localhost:5173/home?mode=preview`.
O indicador **Demonstração** deve ficar visível. Não apresente esse modo como API,
login ou persistência de servidor.

Standard oferece seis exemplos e rascunhos somente no navegador. Education oferece
perfis fictícios **Professor/Aluno**, turma, exercícios/projeto e uma fila de revisão.
Você pode criar uma atividade, alternar para aluno, entregar, voltar ao professor,
revisar e publicar feedback. Os dados Education sobrevivem à troca de área dentro
da página, mas **reiniciam ao recarregar**. Não recarregue entre submissão e revisão
nessa demonstração. Para repetir do zero, faça refresh e anuncie o reinício.

O Monaco e as fontes são assets locais. Depois de baixar/instalar dependências e
iniciar o Vite, não exigem CDN externo. O editor de texto acessível permanece
disponível por **Usar editor de texto**, inclusive se o Monaco falhar.

## Iniciar neste Windows

O checkout está em `C:\Users\Aluno 27\NERDFUDIDO\devleague`.

```powershell
Set-Location -LiteralPath 'C:\Users\Aluno 27\NERDFUDIDO\devleague'
git status --short --branch
node --version
node 'C:\Users\Aluno 27\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs' --version
node 'C:\Users\Aluno 27\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs' --filter @devleague/web-vite dev --host 127.0.0.1
```

Node local 26.12.1 e pnpm 11.16.0 foram reutilizados. A API exige Node 24.x;
prefira 24.x para um ambiente novo. Não foi preciso reinstalar dependências nem
alterar política do Windows. Se a porta 5173 já responder, reutilize o servidor.
Somente instale, quando necessário, com `pnpm install --frozen-lockfile`.

Não inicie Next.js, banco, fixture, worker ou bridge para esta apresentação.
O `.env.local` público existente contém a configuração do frontend; foi preservado.
O `.env` e as contas de teste continuam privados e ignorados pelo Git.

## Verificações reproduzíveis

```powershell
node 'C:\Users\Aluno 27\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs' --filter @devleague/web-vite test
node 'C:\Users\Aluno 27\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs' --filter @devleague/web-vite build
node node_modules/eslint/bin/eslint.js apps/web-vite/src --max-warnings=0
$env:PLAYWRIGHT_BROWSER_CHANNEL = 'chrome'
node apps/web-vite/scripts/standard-browser-smoke.mjs
node scripts/pi-education-product-smoke.mjs
node scripts/unified-product-smoke.mjs
node scripts/monaco-input-smoke.mjs
```

O smoke conectado é opt-in, usa as contas sintéticas já autorizadas no `.env`
local e escreve rascunhos, turma, matrícula, atividade, entrega e revisão de teste
pelas APIs existentes. Não usa chave administrativa ou banco diretamente:

```powershell
$env:RUN_CONNECTED_PRODUCT_SMOKE = 'true'
node scripts/unified-connected-smoke.mjs
node scripts/unified-connected-inspection.mjs
```

Não aponte esse smoke a produção. Nenhuma senha é solicitada ou impressa pelo script.

## Handoff seguro para outro computador

Leia `AGENTS.md`, 47, 57, 58 e este documento. Antes de trocar qualquer branch,
confira status, remotes, branches, commits locais e worktrees. Faça fetch de branches
e tags; siga a branch remota `feat/standard-practice`. Se houver alterações ou
divergência, crie worktree separado conforme 47. Nunca use reset/clean/force-push
para reproduzir a apresentação.

Preserve `.env` existentes. Recrie somente a configuração pública necessária em
um computador novo por um canal autorizado, sem transportar sessões, senhas,
tokens ou chaves administrativas. Credenciais das contas devem chegar por meio
privado. Sem elas, use o fallback explícito.

Os marcos `v0.1.0-education-mvp` e `v0.2.0-standard-mvp` são imutáveis. O novo
frontend deve ser inspecionado pelo commit/Preview da entrega, sem presumir que
um tag antigo contém a apresentação unificada. `main` não recebe merge.

O Preview Vercel permanece protegido. Abra com uma conta Vercel autorizada ou
use o conector autenticado com acesso temporário gerenciado internamente. Não
publique parâmetros de compartilhamento, tokens OIDC ou segredos de bypass.
