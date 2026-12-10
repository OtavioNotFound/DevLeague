# 68 — Checkpoint aprovado e handoff para ChatGPT

10/12/2026. Apresentação: **11/12/2026**; entrega final: **18/12/2026**.

## Estado autoritativo desta entrega

O usuário aprovou o visual Standard das rodadas 66/67 e autorizou commit, push e
Preview protegido. Essa aprovação substitui as anotações históricas de aguardar
inspeção. **Não redesenhar as interfaces aprovadas.** Branch: `feat/standard-practice`.
Base recebida: `20a2847f57557189feace91df6903489f9e026b2`, com alterações locais
preservadas e incluídas nesta entrega. Publicação concluída conforme a seção seguinte; não confundir a aplicação antiga
`c1f960d` com o novo acabamento.

## Publicação concluída — evidência remota

- **Commit da aplicação aprovado, enviado e implantado:** `d26f19e68af036713b9f7037803ae280c8c5410e`, branch `feat/standard-practice`.
- **Preview imutável READY:** https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home. Deployment `dpl_H3yNXJVwFQZhUADXHS4FQE87zSbJ`, target Preview, plano Hobby, proteção ativa.
- **PASS hospedado:** health/readiness pelo proxy HTTP 200 e PostgreSQL ready; conta professor/aluno real; sessão/abas/logout; Standard catálogo/filtros/Monaco/save/refresh e restauração do texto original; Education com feedback publicado existente e fronteira de acesso do aluno. Testes conectados com hora alinhada somente no navegador (-10800000 ms); nenhum erro inesperado de console ou página.
- **PASS hospedado demo:** `/dashboard?mode=preview` (Biblioteca), `/home?mode=preview`, prática/workspace/Monaco, rascunho local, discussão sintética e Education professor/aluno, zero chamadas API. Assets/fontes/worker Monaco HTTP 200; requisição sem autorização recebe 302, proteção preservada.
- Relatórios sanitizados: [sessão hospedada](assets/cloud-checkpoint/hosted-session.json), [demo hospedada](assets/cloud-checkpoint/hosted-demo.json), [assets/API/proteção](assets/cloud-checkpoint/hosted-assets.json) e [deployment](assets/cloud-checkpoint/deployment.json).
- O commit documental posterior inclui esta comprovação e o mesmo código da aplicação; o SHA acima identifica exatamente o Preview validado, não um hash auto-referente do documento. Consulte `git log -1`/remote HEAD para o último checkpoint documental. Não criar deployment duplicado para a aplicação já verificada.
- Arquivos de implementação, SVGs, briefing/referências, screenshots, testes, docs e `knowledge/` enviados ao GitHub; nenhum trabalho essencial do produto fica só em `Downloads/` ou `output/`. Arquivos privados de ambiente preservados, ignorados pelo Git e inalterados; dependências/cache e credenciais não devem ser publicados.

## O que foi preservado e entregue

- Central de atividades Home, SVGs originais, sidebar 216px/header 64px, shell
  Standard, Biblioteca compacta, Coleções, perfil e rascunhos.
- Arena demonstrativa com preparação, editor Monaco/fallback e encerramento;
  Comunidade demonstrativa com lista/vazio, autoria local, perguntas/respostas,
  busca/filtros e resposta útil. Nenhum backend competitivo/social novo.
- Education mantém workspace distinto, mesma conta/sessão e switcher, permissões
  professor/aluno, domínio de entregas e avaliação humana existentes.
- JavaScript/React/Vite/Monaco/pnpm, backend NestJS, PostgreSQL, Supabase e proxy
  existentes. Nenhuma alteração de schema, serviço/plano, main ou tag de marco.
- Originais não sensíveis do pacote aprovado em
  [design/standard-activity-center](design/standard-activity-center/): briefing e
  referências desktop/mobile (briefing com whitespace final normalizado). SVGs de execução em `apps/web-vite/src/assets/`.
- Antes/depois e relatórios nas pastas `docs/assets/presentation-polish/` e
  `docs/assets/cloud-checkpoint/`; testes reproduzíveis em `scripts/`.
- [Roteiro e discussão sintética 69](69_PRESENTATION_DEMO_DATA.md), sem dados reais.

## Validação desta rodada

| Verificação | Resultado efetivamente executado |
| --- | --- |
| Frontend unitário | **66/66 PASS**, nenhum skip |
| ESLint frontend | **PASS**, zero avisos |
| Build Vite com Node 24.24.0/pnpm 11.16.0 | **PASS**; aviso conhecido de bundles acima de 500 kB, incluindo Monaco |
| `git diff --check` | **PASS**; avisos Git de futura conversão LF/CRLF não são erro de whitespace |
| Visual aprovado | Home e Education desktop PNGs idênticos ao baseline; navegação Standard sem overflow em 1920/1440/1024/768/390/320 |
| Sessão conectada local | **PASS com relógio ajustado somente no Playwright**: professor/aluno, refresh/abas/logout, permissões, Education/feedback existente, falha/retry |
| Standard conectado | **PASS**: catálogo, busca/filtros, Monaco/fallback, pendência entre áreas, salvar/recarregar; texto original restaurado no final |
| Discussão sintética | **PASS**: contexto limpo, autoria/resposta/útil e zero chamadas API/contas reais |
| API pelo proxy local | health **200**; readiness **200**, `postgres: ready` |

Falhas e limites não foram apagados: primeira rodada de sessão falhou na injeção
de erro da fila, usando seleção de atividade sem exigir publicação e sem aguardar
o carregamento. O teste agora exige atividade publicada e espera a resposta.
A primeira rodada visual passou toda a demo, mas login conectado recebeu **429**.
Repetição conectada sequencial com relógio correto passou. Relatórios originais
FAIL são preservados ao lado dos PASS. A primeira execução do lint incluiu scripts
ignorados pela configuração e falhou por cinco avisos de arquivo ignorado; o lint
aplicável ao frontend passou. Scripts adicionais têm verificação de sintaxe.

### Relógio e autenticação

O Windows está aproximadamente **três horas à frente** do HTTP Date do servidor.
Os testes conectados alinhados usam `SITE_CLOCK_OFFSET_MS=-10800000` ou
`POLISH_CLOCK_OFFSET_MS=-10800000` **somente nas páginas Playwright**. Nenhuma hora,
política de segurança ou configuração Auth do computador foi alterada. Isso não
comprova login comum resolvido neste Windows. Na próxima máquina confira a hora;
não transporte esse offset sem medir. O fallback demo independe do login.

## Publicação e acesso protegido

Projeto existente `dev-league-web`, plano **Hobby**; proteção Vercel habilitada
`all_except_custom_domains`. Somente Preview da branch de desenvolvimento.
Nenhuma publicação em produção, alteração Render/Supabase, plano ou chave.

Use login Vercel autorizado ou o conector Vercel de ChatGPT para obter acesso
temporário autorizado ao deployment protegido. Não cole links temporários com
credenciais no Git, documentação ou chat. Proteção Vercel não substitui login
DevLeague. Origens diferentes de Preview não compartilham sessão/localStorage.

## Retomar em outro computador ou ChatGPT

1. Leia `AGENTS.md`, `knowledge/Home.md`, esta nota e [69](69_PRESENTATION_DEMO_DATA.md).
   Depois consulte 47 e 63–67 conforme necessário. As decisões mais recentes
   substituem as antigas homes mistas/hub de três links.
2. Inspecione `git status --short --branch`, remotes, branches, log e worktrees
   antes de fetch/switch. Faça `git fetch origin --tags`. Se houver trabalho local,
   preserve e crie outro worktree; não use reset/clean/force-push.
3. Recupere `origin/feat/standard-practice`. Confira SHA real, não confie somente
   no número de commit escrito na conversa. Não altere main nem tags MVP.
4. Preserve `.env`, `apps/web-vite/.env.local` e configuração privada. Não estão
   no Git. As contas adultas sintéticas autorizadas ficam em arquivo privado;
   sem elas, declare que validação conectada não foi executada.
5. Reutilize Node 24.x e pnpm 11.16.0. Só instale dependências faltantes com
   `pnpm install --frozen-lockfile`. Não inicie Next.js, banco ou fixture por padrão.
6. Inicie `pnpm --filter @devleague/web-vite dev --host 127.0.0.1` na porta 5173.
   Home: `http://127.0.0.1:5173/home`; demo: acrescente `?mode=preview`.
   `/dashboard?mode=preview` abre a Biblioteca, não a Central de atividades.
7. Confira health/readiness pelo `/api/v1/health` e `/api/v1/health/ready` do
   frontend; sem configuração conectada use demo explícita. Não imprima valores
   de ambiente, tokens, sessões, códigos privados ou senhas.
8. Não implemente novas funcionalidades sem o próximo pedido. Priorize ensaio,
   estabilidade, tempo correto, acessibilidade e apresentação honesta.

### Comandos reproduzíveis

```powershell
pnpm --filter @devleague/web-vite test
pnpm exec eslint apps/web-vite/src --max-warnings=0
pnpm --filter @devleague/web-vite build
git diff --check
node scripts/presentation-demo-smoke.mjs
# Somente com arquivo privado autorizado, nunca incluído em relatórios:
$env:HOSTED_ACCOUNTS_FILE='.env'
$env:PLAYWRIGHT_BROWSER_CHANNEL='chrome'
$env:SITE_REPORT_DIRECTORY='output/playwright/checkpoint-session'
# SITE_CLOCK_OFFSET_MS somente se a hora da máquina estiver incorreta e medida.
node scripts/site-session-browser-smoke.mjs
```

O script de sessão aceita `VERCEL_PREVIEW_ACCESS_FILE` privado e efêmero, contendo
o link autorizado do conector, ou OIDC existente, sem desativar proteção. Valida
origem antes de navegar. `RUN_SITE_DRAFT_WRITE=true` é opt-in, usa conta sintética
e restaura o texto anterior; Education permanece somente leitura nessa suíte.
Não publique screenshots de conta pessoal. Evidências públicas desta entrega
usam apenas demonstração ou relatórios sanitizados.

## Limitações e próximas prioridades

- Login nativo deste Windows depende de sincronização correta; não fazer reparos
  de sistema ou mudanças de segurança para contornar autenticação.
- Render Free pode despertar lentamente; preparar fallback local antes da fala.
- Monaco carrega assets grandes sob demanda; textarea acessível permanece disponível.
- Não há execução/aceite de código, conclusão automática, competição online ou
  comunidade conectada. Não inventar métricas, usuários online ou relações entre
  desafios pessoais e trabalhos da turma.
- Educação conectada: regressão de dados/feedback existentes; criação/publicação,
  envio e nova avaliação hospedados **não reexecutados neste checkpoint**.
- Gate de certificado Windows **23 PASS/1 FAIL** é registro anterior de 65,
  não um teste corrigido ou reexecutado aqui. Não alegar todos os gates backend verdes.
- Prioridade imediata: ensaio com a máquina de apresentação e hora correta;
  depois tratar limites conforme novo pedido, sem reabrir o design aprovado.

Arquivos privados/dependências/cache não são entregáveis remotos; nenhum deles
deve ser necessário para entender ou recuperar o código aprovado. A aplicação
demo funciona sem credenciais após instalar dependências e iniciar Vite.

### Conferência de integridade final

`main` permanece em `e0a3819d8a3272aae2eb0420096d372949b2f41e`. Tags anotadas remotas preservadas: `v0.1.0-education-mvp` objeto `f5053615271c0514f112b8640864f43c3514deef`; `v0.2.0-standard-mvp` objeto `8958589f103544a2409260c7b4a4c8a751765459`. Nenhuma mudança de backend, lockfile, dependências ou configuração de hospedagem entrou no checkpoint. Vite permanece em `http://127.0.0.1:5173/home?mode=preview`.
