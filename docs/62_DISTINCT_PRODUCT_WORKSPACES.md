# 62 — Experiências próprias de Standard e Education

Base recuperada e conferida: `8f1e246`, branch `feat/standard-practice`, 09/12/2026.
Escopo frontend RF-PRACTICE-003 / RF-EDITOR-001 / PI-EDU-001 / PI-SEC-001.

## Correção de direção aprovada pelo usuário

A home unificada de prática e turma não é mais a direção do produto. Compartilhar
marca, conta, sessão e primitivas não exige compartilhar a mesma composição.
Standard é um ambiente de prática; Education é um ambiente de sala de aula.
A decisão substitui a composição unificada dos documentos 58–61, que permanecem
como histórico de implementação/aceite. Não adicionar tela intermediária de escolha.

## Plano visual antes da implementação

Tokens preservados: #0a0a0a canvas, #151515 e #202020 painéis, #f1f1ef texto,
#b4b4b4 texto secundário, #b11226 ação principal. Switzer local e SVG original.
Apoio semântico: azul para strings, âmbar para matemática, verde suave para arrays;
texto/ícone também identificam o tema. Sem gradientes, neon ou ícones de terceiros.

Standard: navegação compacta própria, hub com ação real de retomada e prévia visual,
trabalho recente lateral, catálogo em tiles com gráficos SVG originais de conceitos
ou exemplos reais disponíveis. O código do usuário não é publicado nas prévias.
Editor ganha superfícies de ferramenta; enunciado e código seguem legíveis.

```
Standard / Education [switcher]                     Conta
Início     [Retomar desafio + prévia] [Trabalho recente]
Desafios   [tile de desafio] [tile] [tile]
```

Education: contexto da turma, navegação institucional própria e espaço de trabalho
estruturado. Professor: criar → preparar atividades → revisar entregas reais da
atividade selecionada. Aluno: trabalho por enviar, prazo, entrega e feedback.
Sem promoção de prática acima da tarefa de turma, sem estética de jogo na avaliação.

```
Standard / Education [switcher]                     Conta
Turma + instituição sob demanda
Visão | Atividades | Alunos | Correções | Projetos
[Atividades da turma]                 [Entregas / feedback]
```

A busca ui-ux-pro-max voltou a recomendar padrão de landing com depoimentos e
paleta verde: inadequado para esta tarefa. Não aplicado. Direção baseada nos fluxos
existentes e nas restrições do usuário; legibilidade/foco/toque das skills mantidos.
Não foi fornecido arquivo acessível da referência Chess.com nesta conversa; foram
usados apenas os princípios descritos pelo usuário, sem copiar layout ou ativos.

## Implementação e limites de apresentação

- `/home` e `/dashboard` usam o mesmo hub Standard. O componente de conta de
  prática permanece montado entre hub, catálogo e editor; texto pendente pode ser
  retomado sem descartar a sessão. Não há chamadas Education no hub.
- `ApplicationShell` compartilha conta, marca e switcher, mas aplica composição e
  navegação próprias por produto. Education não apresenta o menu de prática como
  navegação da turma. Não há tela intermediária obrigatória de escolha.
- `ChallengePreview` e `TopicGraphic` desenham SVGs originais a partir de temas
  reais. Exemplos só são exibidos quando fornecidos pelo catálogo/fixture. Como a
  lista autenticada não fornece exemplos completos, ela usa gráficos de conceitos,
  sem consulta N+1 nem solução inventada. Rascunhos recentes mostram metadados,
  nunca publicam código privado como visual decorativo.
- O editor tem painéis de ferramenta, controles compactos, estado de sincronização
  perto do save e botão de salvar visível no primeiro viewport desktop verificado.
  Monaco, fallback, limite de tamanho e revisão otimista continuam os mesmos.
- TeacherClassroomHome e StudentClassroomHome reutilizam dados/ações existentes.
  Caixa do professor consulta **somente a atividade selecionada**, usando a mesma
  requisição de entregas já existente; não inventa total da turma. Loading, erro e
  vazio têm estados distintos, vinculados ao ID da atividade para não rotular dados
  antigos como se fossem da nova seleção.
- O professor acessa matrículas por Ver alunos/Turmas. O aluno prioriza trabalho
  por enviar e abre feedback publicado; sem promoção de Standard no painel.
- A demonstração usa os mesmos componentes de painel com adaptadores de fixtures,
  mantendo identificação e reinício no refresh. Dados da conta não são usados nela.
- Nomes de turma/instituição foram preservados. O smoke de escrita criou uma nova
  atividade sintética e uma turma de isolamento através de contratos autorizados;
  por isso o número de linhas reais pode diferir entre baseline e captura final.

Skills aplicadas: frontend-design, ui-ux-pro-max, React best practices e
webapp-testing/Playwright. Usado Chromium/Playwright JS já instalado (Python
Playwright não está instalado); não se adicionou dependência ou skill. Sem nova
biblioteca de ícones, animação, autenticação, schema ou infraestrutura.

## Antes e depois — aplicação real

As cinco comparações são com contas sintéticas autorizadas e o mesmo contexto de
turma original. Capturas não são mocks de design. Os enunciados e nomes são os
reais do ambiente de desenvolvimento, sem renomear dados para a apresentação.

| Área | Antes | Depois |
| --- | --- | --- |
| Hub Standard | [Antes](assets/products/standard-home-before.png) | [Depois](assets/products/standard-home-after.png) |
| Catálogo | [Antes](assets/products/standard-catalog-before.png) | [Depois](assets/products/standard-catalog-after.png) |
| Workspace | [Antes](assets/products/standard-workspace-before.png) | [Depois](assets/products/standard-workspace-after.png) |
| Professor | [Antes](assets/products/education-teacher-before.png) | [Depois](assets/products/education-teacher-after.png) |
| Aluno | [Antes](assets/products/education-student-before.png) | [Depois](assets/products/education-student-after.png) |

Mobile: [hub](assets/products/standard-home-390.png),
[catálogo](assets/products/standard-catalog-390.png),
[editor](assets/products/standard-workspace-390.png),
[professor 320](assets/products/education-teacher-320.png),
[aluno 390](assets/products/education-student-390.png).
[Monaco real](assets/products/standard-monaco.png),
[turma vazia](assets/products/teacher-empty.png) e
[erro de transporte do aluno](assets/products/student-error.png).

## Verificação executada

| Verificação | Resultado / escopo |
| --- | --- |
| `pnpm --filter @devleague/web-vite test` | **45 PASS**; testes frontend existentes preservados |
| `pnpm exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm --filter @devleague/web-vite build` | **PASS**, 14,62 s; aviso conhecido de chunks Monaco >500 kB |
| `product-layout-smoke.mjs` | **PASS real**, cinco larguras 1440/1024/768/390/320 em hub, catálogo, workspace e homes professor/aluno; Monaco real; zero overflow e zero console/pageerror |
| `site-session-browser-smoke.mjs` | **PASS real** visitante e dois perfis, sessão/switcher/refresh/nova aba/logout, rotas diretas/query/destino validado, catálogo/filtros/vazio, Standard sem requests institucionais, foco/Escape no portal, inbox erro/retry sem falso zero, save/refresh e mobile |
| Mesmo smoke: pendência | **PASS real** editor → hub → retomar preserva texto ainda não salvo, desafio e linguagem; saída cancelada conserva texto; save restaurado depois |
| `unified-connected-smoke.mjs` | **PASS real** autoria guiada, rubrica, publicação, matrícula, Monaco/draft/envio do aluno, revisão privada invisível → feedback/nota publicados após refresh; isolamento/permissão 404 e 401 sem sessão |
| `classroom-states-smoke.mjs` | **PASS real** turma existente sem atividades não fica carregando para sempre; abort de progresso do aluno não vira zero, mantém sessão e recupera por Atualizar dados |
| `unified-connected-inspection.mjs` | **PASS real** contexto/feedback nas cinco larguras; falha de rascunhos com retry; save offline conserva texto |
| `unified-product-smoke.mjs` | **PASS demonstração**, cinco larguras, navegação própria/switcher, dados Education em memória preservados, rascunho/retomada, Escape, fechamento ao tocar seção, foco e reduced motion |
| Education produto | **PASS demonstração** exercício e projeto, autoria/rubrica/submissão/revisão/feedback; contrato HTTP simulado também passou e não conta como aceite hospedado |
| Monaco | **PASS**, dez sequências de teclado em 1440/390, fallback/refresh exatos |
| Health/readiness | **200 reais** pelo frontend local e serviços existentes |

Relatórios sanitizados: [verification.json](assets/products/verification.json).
Comandos novos (somente leitura, configuração privada existente):

```bash
node scripts/product-layout-smoke.mjs
node scripts/classroom-states-smoke.mjs
RUN_SITE_DRAFT_WRITE=true node scripts/site-session-browser-smoke.mjs
```

O terceiro comando salva/restaura somente o rascunho Standard sintético; não executa
código. O smoke de autoria tem opt-in separado `RUN_CONNECTED_PRODUCT_SMOKE=true`
e usa Render/Supabase reais. Nenhum emissor ou resposta HTTP fabricada é contado
como integração real. Falhas de transporte deliberadas são identificadas; os logs
de console afirmados como limpos referem-se a erros inesperados.

### Falhas intermediárias e correções

- Seletores antigos de home/menu e o acesso à matrícula na home foram atualizados
  para as novas jornadas, mantendo os asserts de persistência/permissões.
- **Bug real de teclado:** eventos de EducationNavigation em portal React não
  chegavam ao handler do aside. Escape passou ao ancestral lógico compartilhado,
  retornando foco ao botão; uma seção escolhida fecha o menu somente após aceitar
  a navegação. Regressão executada nas cinco larguras. Links nativos também
  preservam instituição/turma na query.
- A inspeção do caso sem atividade mostrou risco de loading permanente; o estado
  vazio tem precedência sobre um request inexistente. Verificado com turma real.
- A ausência de dados do aluno após falha não é mais apresentada como contagem
  zero; `classReady` separa consulta pendente/falha de lista vazia confirmada.

## Limitações

Não foram reexecutados Safari/Firefox, leitor de tela, expiração natural de token,
projeto completo **hospedado** nem o aceite integral de concorrência entre contas
(documento 55). Projeto completo foi reexecutado em demonstração; escrita real de
exercício/feedback e isolamento foram reexecutados. Sem judge, XP, streaks, ranking,
conclusão automática ou fila offline durável. Salvar não é conclusão.

A caixa de entregas é por atividade, não uma fila agregada da instituição. Render
Free pode ter cold start; aquecer antes da apresentação. Proteção Vercel permanece
separada do login DevLeague; sessões não cruzam origens. Backend, contratos,
autorização, configuração privada, main e marcos permanecem preservados.

## Publicação

- Branch remota **`feat/standard-practice`**.
- Implementação **`202bc56e35a95a1562f7b8ef9e97e015bb1be50f`**.
- Preview conectado: **https://dev-league-33lcntaf1-otavio-moury-s-projects.vercel.app/home**.
- Demonstração explícita: https://dev-league-33lcntaf1-otavio-moury-s-projects.vercel.app/home?mode=preview ; Education usa `/education?mode=preview`.
- Deployment `dpl_214hqAwJxcSywZSvjiEGfpkfxdEX`, **READY**, origem Git, SHA/branch conferidos. Build remoto 22,8 s.
- Artefato `/assets/index-CkWF5HDi.js` coincide com build local; novos marcadores de ambos os produtos e Supabase dev aprovado presentes, sem fixture Auth.
- `site-session-browser-smoke.mjs`, `product-layout-smoke.mjs` e `classroom-states-smoke.mjs` **PASS no novo Preview**, usando as contas reais de desenvolvimento.
- Sessão/switcher/refresh/nova aba/logout, rascunhos/filtros/Monaco, retomada ainda não salva, inbox e falhas/vazios, contexto/query e cinco larguras: **PASS reais**. Zero erros inesperados de console/JavaScript.
- Health/readiness **200** pelo Preview. Sem autenticação Vercel, `/home` retorna **302**, mantendo a proteção separada do login DevLeague. Headers OIDC temporários foram restritos à origem exata; nada foi enviado ao Supabase ou publicado como estado de browser.
- As capturas Depois selecionadas acima agora são do **Preview efetivamente testado**. Baseline Antes foi capturado localmente antes das alterações, com os mesmos perfis/contexto original de turma.

Reprodução autorizada, sem senhas/tokens na linha de comando:

```bash
TEST_FRONTEND_ORIGIN=https://dev-league-33lcntaf1-otavio-moury-s-projects.vercel.app \
  SITE_REPORT_DIRECTORY=output/playwright/products/preview \
  RUN_SITE_DRAFT_WRITE=true \
  HOSTED_ACCOUNTS_FILE="$HOME/.config/devleague/hosted-pilot-accounts.env" \
  PLAYWRIGHT_BROWSER_CHANNEL=chromium \
  npx --yes vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/site-session-browser-smoke.mjs
```

O smoke acima faz save/restauração somente de texto Standard sintético; Education
é leitura/falha deliberada de transporte. A autoria/envio/feedback foram validados
no frontend local contra os mesmos serviços reais, em relatório separado. Os
scripts de layouts/estados também aceitam a origem verificada e são somente leitura.
`product-artifact-smoke.mjs` está fixado neste Preview e valida artefato/proteção.

O commit posterior de handoff contém documentação, evidências e o script de artefato,
sem alterar a aplicação de `202bc56`. A URL acima é imutável e foi realmente testada,
mesmo se a integração Git criar um Preview adicional de documentação. Não houve
redeploy Render, modificação Supabase, merge em main ou alteração de marcos.
