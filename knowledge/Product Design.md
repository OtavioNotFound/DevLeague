# Design do produto

## Encerramento 70 — curso → Linux, 10/12/2026

**Visual aprovado e congelado para 11/12.** Reutilizar `~/.codes/NERDFUDIDO/devleague-standard`; recuperar `origin/feat/standard-practice` com preservação de alterações e commits locais. [Comandos seguros 47](../docs/47_CROSS_DEVICE_SETUP.md) e [handoff vigente 70](../docs/70_END_OF_DAY_LINUX_HANDOFF.md). Não redesenhar nem implementar features.

Activity Center, Biblioteca/Coleções, Arena/Comunidade e shell Standard aprovados preservados; landing e Education distintas com Auth compartilhado, sem mudança de código. Identidade: carvão #18181A, sidebar #101011, superfícies #242426, vermelho #B11226, Switzer/SVGs originais, sidebar 216px/header 64px. Código aprovado `d26f19e`; base documental `21eecd7`. **Nesta rodada:** 66/66 unitários, lint frontend, build e diff-check PASS; cache reutilizado. **Encerramento publicado e validado:** Preview protegido READY https://dev-league-mwf4ihw4j-otavio-moury-s-projects.vercel.app/home; commit implantado `b99e4b312d923e36458ce28daabf1d00efba86e3`, branch `feat/standard-practice`. O HEAD documental posterior só acrescenta testes/docs/evidências, mantendo o mesmo código da aplicação. Nesta rodada: 66 testes/lint/build/diff PASS; landing, Auth professor/aluno, Standard filtros/Monaco/save/refresh e texto original restaurado, Education/feedback existente/limite de acesso PASS; API health/readiness 200, PostgreSQL ready; Arena/Comunidade demos isoladas PASS, zero API; assets/worker/fontes 200 e proteção ativa. Relógio alinhado apenas no Playwright; Windows +3h continua limitação. Falhas desta rodada: nenhuma. Não executados: Linux doméstico, novas escritas Education, gates backend e correção do relógio nativo. [Handoff 70](../docs/70_END_OF_DAY_LINUX_HANDOFF.md), [retomada 47](../docs/47_CROSS_DEVICE_SETUP.md).

**Limites:** Arena é simulação sem partida/judge/rating; Comunidade usa identidades e textos só locais. Standard salva texto, sem executar/aprovar código. Education tem autorização e avaliação humana existentes; novas escritas Education não são parte desta regressão. Windows +3h; browser conectado exige hora correta, não transportar offset ao Linux. Prioridade: hora Linux correta, ensaio, acesso das contas sintéticas e fallback Vite demo; nenhuma feature/infra nova.

**Histórico anterior abaixo.**


## Checkpoint 68 — publicado e verificado, 10/12/2026

Visual Standard 66/67 aprovado pelo usuário e publicado na branch `feat/standard-practice`, mantendo Education e infraestrutura existentes. [Handoff autoritativo 68](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md) e [roteiro/dados sintéticos 69](../docs/69_PRESENTATION_DEMO_DATA.md) substituem os pedidos históricos abaixo de aguardar inspeção. Não redesenhar.

**Verificado nesta rodada:** 66 testes unitários, lint frontend, build e diff-check PASS; sessão professor/aluno real, Standard com Monaco/save/refresh e restauração do texto original, Education com feedback existente e autorização PASS com hora alinhada apenas no Playwright. Demo isolada de discussão PASS sem conta nem API. Capturas antes/depois, referências visuais originais e SVGs incluídos no Git. Relógio Windows +3h permanece limitação; falhas iniciais e condições estão documentadas. **Publicado e verificado:** aplicação `d26f19e68af036713b9f7037803ae280c8c5410e` em `feat/standard-practice`; Preview protegido READY: https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home. Handoff documental posterior mantém o mesmo código. Sessão Standard/Education real e health/readiness/PostgreSQL PASS no Preview, com relógio correto somente no Playwright. Demo e assets/Monaco PASS; nenhuma alteração de infraestrutura ou proteção. Evidências completas no [68](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md).

**Histórico abaixo — não representa pendência de aprovação atual.**


## Direção vigente — acabamento para apresentação, rodada 67

**Decisão explícita:** usuário aprovou a Home da rodada 66. Preservar sua composição,
artes, desafios, filtros e retomada; seu shell agora é comum a todas as áreas Standard.
Sidebar desktop 216px/header 64px; carvão #18181A, sidebar #101011, superfícies #242426,
vermelho #B11226, Switzer e logo originais. Education continua com experiência própria.
Arena tem versus/estados existentes, Monaco desktop e fallback acessível; sem resultado
inventado. Comunidade começa pela lista/vazio e abre formulário via Nova pergunta;
contagens/filtros derivam somente de conversas locais realmente criadas. Demos explícitas,
sem fake social conectado. Capturas Home/Education desktop idênticas às anteriores.
**Acabamento final aguarda inspeção local; não publicar.** [67](../docs/67_STANDARD_PRESENTATION_POLISH.md).
As direções abaixo são históricas quando conflitarem com esta atualização.

## Direção atual — Central de atividades local, rodada 66

O usuário forneceu `Downloads/DevLeague-Standard-design` (extraído do zip) e o
`CODEX-DESIGN-PROMPT.md`, lido integralmente. A referência substitui **somente a Home
com três links horizontais**: Prática/Arena em 7/5, artes SVG fornecidas, três desafios
publicados, temas, comunidade demonstrativa e retomada real. Switzer/logo preservados.
Implementação React/JS/Vite local em `/home`; chrome condicionado à Home para manter
Biblioteca/Coleções/Education intactos. Não há fallback de catálogo conectado para demo.
**Resultado visual ainda aguarda aprovação; sem push/deploy.**

Geometria 1440: sidebar 216, header 64, conteúdo x=248, painéis y=172/258px; mobile
390: margem 14 e ordem da referência. Seis larguras verificadas; comparação antes/depois
de Biblioteca/Coleções/Education com PNGs idênticos. Código pendente continua protegido
ao entrar em demos/Education e pode ser retomado sem inventar salvamento/conclusão.
Fontes, limites, capturas e resultados em [66](../docs/66_STANDARD_ACTIVITY_CENTER.md).
As decisões anteriores abaixo são históricas nos pontos de Home substituídos.

**Decisão existente:** canvas #0a0a0a, superfícies carvão, vermelho #b11226, Switzer local e marca original. Listas/separadores e hierarquia editorial; sem templates de dashboard, gráficos decorativos ou métricas inventadas.

**Direção desta rodada:** priorizar retomada e trabalho que exige atenção; reduzir avisos técnicos repetidos e navegação sem ação clara. Hierarquia por tarefa e papel; revelar opções avançadas somente quando úteis. Em erro, informar o que falhou e como recuperar, sem mostrar falsos zeros.

Requisitos: teclado, foco visível e não encoberto, alvos de toque, contraste, estados loading/vazio/erro, textos naturais pt-BR e reduced motion. A cor não é o único indicador de estado. Preservar código pendente e fallback do Monaco.

Fontes: [12 — design system](../docs/12_DESIGN_SYSTEM.md), [58](../docs/58_UNIFIED_PRODUCT_PRESENTATION.md). Auditoria, decisões e comparações antes/depois no [documento 60](../docs/60_USABILITY_PRODUCT_MATURITY.md), [[Backlog]] e [[Session Handoff]].

Site público: hero original com composição fiel do desafio, CTA concreta e demonstração explícita; páginas próprias para prática e sala de aula. Navegação pública superior; navegação pessoal lateral. Avisos de desenvolvimento removidos da rotina. Contexto institucional disponível sob demanda; turma e tarefa primeiro. Critérios e antes/depois no [documento 61](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md).

## Direção vigente — rodada 62

Correção explícita: experiência Standard compacta e visual de prática, Education estruturada por turma. Não repetir o dashboard editorial unificado; compartilhar autenticação e identidade não implica interfaces iguais. Hub/catálogo Standard são a âncora visual antes do editor. Education prioriza preparar, entregar e revisar; sem promoção de prática acima das tarefas da turma. [Documento 62](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md) substitui a composição anterior.

## Direção vigente — rodada 63

**Decisão explícita:** Biblioteca em lista compacta é o destino principal; `/home` e `/dashboard` são aliases. Coleções separadas em `/collections`, derivadas somente dos temas reais e com links para os mesmos filtros. Retomada curta somente com rascunhos. O hub/banner/tiles da rodada 62 foi rejeitado. Preservar Switzer, marca, carvão e #b11226; sem métricas inventadas ou currículo. Education mantém sua composição. [Fonte e limites do aceite](../docs/63_STANDARD_LIBRARY_COLLECTIONS.md).

## Rodada 64 — três pilares de Standard

Início volta a ser uma entrada própria, com três acessos compactos e uma ação primária (Biblioteca). Não é o hub/banner de exercício rejeitado. Prática mantém lista/coleções/filtros/rascunhos aprovados. Arena e Comunidade expõem disponibilidade real e entrada deliberada nas demonstrações; nunca inventar multiplayer, feed conectado ou atividade privada pública. Perfil próprio usa username do servidor. [Documento 64](../docs/64_STANDARD_PILLARS.md).
