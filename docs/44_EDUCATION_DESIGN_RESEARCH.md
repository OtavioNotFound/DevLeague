# 44 — Pesquisa e redesign do espaço do professor

08/12/2026. Escopo: navegação e autoria do professor em Education, sobre os fluxos
persistidos existentes. PI-EDU-001/002/004/005 e PI-SEC-001 preservados. Sem mudança
em schema, API, autenticação, permissões, judge ou rating. Talent, portal, Arena,
landing pública e frontend Next.js preservados.

## Continuidade e decisão visual

Worktree cumulativo `bridge/task-5`:
`/home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge/state/worktrees/task-5`.
Base Git `e0a3819`; implementação continua não commitada. Checkout original/main
intacto. Coordenador parado; nenhuma nova janela de oito horas. Instalação dos
arquivos usa lock de execução, backup individual e checkpoints antes/depois em
`state/upgrades/teacher-design-*`. Checkpoint consolidado:
`state/checkpoints/teacher-design-2026-12-08/final` no bridge.

Inspecionados handoff 18, README/AGENTS, escopo 02/30, instruções 17, ADR-011,
fundação 31, contratos 33/38, restauração 37, conexão 43 e fontes atuais do Vite e
legado. A proposta azul do documento 12 é histórica: a restauração aprovada do 37
e `apps/web/app/redesign.css` prevalecem, conforme autorização explícita do usuário.
O candidato Vite do documento 28 já foi aprovado no ADR-011. Sem nova migração.

Plano adotado: navegação lateral discreta, contexto de turma, lista e detalhe de
atividades; autoria fora da página principal. Switzer local em todos os níveis;
canvas `#0a0a0a`, superfícies `#151515/#202020`, linhas `#262626/#484848`, textos
`#f1f1ef/#b4b4b4/#949494`, acento `#b11226` e foco `#e6b7bf`. Marca SVG original.
Os rótulos e ações descrevem trabalho escolar, sem métricas fictícias ou painéis
analíticos. Evitada a composição genérica de cartões repetidos.

## Referências realmente consultadas

Páginas e fontes públicas consultadas nesta execução; os produtos autenticados
não foram apresentados como contas acessadas. Nenhuma marca, imagem, texto de
exercício, CSS ou implementação de terceiro foi copiado para o produto.

| Referência                                                                                                  | Evidência consultada                                                                                                                                                                                                                          | Decisão para DevLeague                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Linear](https://linear.app/)                                                                               | Página pública com navegação de workspace, revisão e propriedades contextuais                                                                                                                                                                 | Sidebar persistente e lista/detalhe; sem copiar ícones, identidade ou densidade extrema.                                                                  |
| [Vercel](https://vercel.com/)                                                                               | Página pública, hierarquia e agrupamento de navegação                                                                                                                                                                                         | Superfícies monocromáticas e separadores discretos; prevalecem os tokens DevLeague. Não foi acessado um dashboard privado.                                |
| [Classroom](https://classroom.google.com/)                                                                  | Entrada autenticada indisponível ao extrator; consultada a [documentação oficial de criação de atividades](https://support.google.com/edu/classroom/answer/6020265?hl=en)                                                                     | Contexto de turma, título/orientações, rascunho separado da publicação, revisão e devolutiva. Sem copiar recursos de agendamento ou IA não implementados. |
| [LeetCode](https://leetcode.com/)                                                                           | Página pública e [workspace público Two Sum](https://leetcode.com/problems/two-sum/) com descrição, exemplos, código e submissões                                                                                                             | Separação de enunciado e revisão. Monaco existente preservado; nenhum conteúdo do problema incorporado e nenhum judge prometido.                          |
| [shadcn/ui](https://ui.shadcn.com/) e [Sidebar Base UI](https://ui.shadcn.com/docs/components/base/sidebar) | Documentação de composição, recolhimento e [fonte real sidebar.tsx](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/bases/base/ui/sidebar.tsx)                                                                                     | Header/nav/grupo de turmas e trigger com nome acessível. Implementação própria em JS/CSS; não instalar a stack do exemplo.                                |
| [React Bits](https://reactbits.dev/) / [Stepper](https://reactbits.dev/components/stepper)                  | Documentação e [JS real](https://github.com/DavidHDev/react-bits/blob/main/src/content/Components/Stepper/Stepper.jsx), CSS associado                                                                                                         | Três etapas com indicador textual, retorno e preservação dos campos. Sem springs, medição contínua ou código externo.                                     |
| [Animated List](https://reactbits.dev/components/animated-list)                                             | Documentação e [JS real](https://github.com/DavidHDev/react-bits/blob/main/src/content/Components/AnimatedList/AnimatedList.jsx)                                                                                                              | Seleção claramente identificada; descartados springs, efeito de entrada por linha e decoração de arquivos. Lista usa botões nativos.                      |
| [Pill Nav](https://reactbits.dev/components/pill-nav)                                                       | Documentação e [JS real](https://github.com/DavidHDev/react-bits/blob/main/src/content/Components/PillNav/PillNav.jsx)                                                                                                                        | Estado ativo persistente. Descartados rollover de rótulos, preenchimento crescente e aparência de vidro. Controles arredondados já eram DevLeague.        |
| [Motion Primitives](https://motion-primitives.com/)                                                         | Site e /docs indisponíveis no extrator; usados [repositório oficial](https://github.com/ibelick/motion-primitives), package.json e [AnimatedGroup](https://github.com/ibelick/motion-primitives/blob/main/components/core/animated-group.tsx) | Não incorporado: exemplo exige Motion e TS e propõe presets/stagger desnecessários aqui. Não se declarou teste do preview inacessível.                    |
| [Motion layout](https://motion.dev/docs/react-layout-animations)                                            | Documentação de layout/layoutId e desempenho                                                                                                                                                                                                  | Reorganização imediata por CSS Grid; não introduzir FLIP/layout animations para listas rotineiras.                                                        |
| [Motion accessibility](https://motion.dev/docs/react-accessibility)                                         | Documentação de reducedMotion/useReducedMotion e redução de transformações                                                                                                                                                                    | CSS `prefers-reduced-motion`; nenhuma dependência Motion necessária.                                                                                      |

## Código, dependências e licenças

**Componentes externos incorporados: nenhum. Dependências adicionadas: nenhuma.**
Não houve alteração em package.json/lockfile neste incremento. Referências foram
usadas para avaliar interações, com implementação própria e componentes existentes.

- shadcn/ui: [MIT inspecionada](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md).
  Se futuramente copiar código substancial, manter copyright e aviso de licença.
  Fonte Base UI atual importa React, @base-ui/react, class-variance-authority,
  helpers de classes e componentes/hook locais. Não é um componente sem dependências.
- React Bits: [LICENSE.md inspecionada](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)
  indicava MIT + Commons Clause, copyright David Haz 2026. Não presumir MIT pura:
  há condição de não redistribuir/vender os componentes ou suas versões portadas
  como produto de componentes. Avisos devem acompanhar cópias substanciais.
  Os JS consultados usam hooks React/CSS; Stepper/AnimatedList importam Hugeicons.
  Não foram instalados Hugeicons, GSAP, Motion ou uma registry.
- Motion Primitives: repositório oficial indicava MIT. As tentativas de abrir o
  arquivo bruto de licença não tiveram sucesso; nenhum código foi incorporado.
  Uma eventual incorporação exige conferir o texto da licença da revisão escolhida.
  AnimatedGroup importa `motion/react` e tipos TS; o site tem Next/Tailwind.
- Motion: [MIT inspecionada](https://github.com/motiondivision/motion/blob/main/LICENSE.md).
  Sem instalação, pois CSS/navegador cobrem a necessidade atual.
- Linear/Vercel/Classroom/LeetCode: referências de produto, sem licença de cópia de
  interface presumida. Nenhum asset desses produtos foi reutilizado.

Essas constatações correspondem às fontes consultadas nesta data, não a uma
promessa sobre futuras versões. Assets Switzer/SVG existentes foram preservados.

## Implementação

- `teacher-workspace.jsx`: sidebar recolhível, turmas, organização retornada pelo
  servidor, busca, filtro de rascunho/publicação, biblioteca da turma e lista/detalhe.
  Navegação usa links reais `?educationView=` e suporta histórico/voltar. Estado de
  busca/filtro é local; não é consulta global nem estatística de todas as turmas.
- Entregas e feedback abre o contexto de revisão da atividade selecionada.
  Progresso dos projetos tem tela própria com marcos e aviso de conclusão declarada.
  Dados sempre vêm dos endpoints existentes; não há novas agregações inventadas.
- Autoria em dialog nativo modal. Três etapas: atividade, conteúdo, avaliação.
  Campos ficam montados ao voltar, com validação antes de avançar. Somente salvar
  envia POST; publicar permanece separado. Falha HTTP mantém os campos para retry.
  Fechar conteúdo alterado pede confirmação; beforeunload protege recarga/saída.
  Não é autosave: campos não salvos continuam locais e não sobrevivem ao descarte.
- `education-connected.jsx`: mesmos handlers e autorização por servidor. O detalhe
  existente é composto como children do shell do professor. Aluno mantém sua jornada.
- `education-teacher.css`: estilos específicos, grid responsivo, superfícies da
  marca, campos e detalhes sem a pilha anterior de caixas.
- `main.jsx`: importa a folha e identifica o intro Education para compactar o
  cabeçalho somente no workspace do professor. A landing pública não foi alterada.
- `education-assignment.jsx`: formulário compartilhado mantém variante completa
  de edição e adiciona variante guiada de criação. Sem mudança de payload.
- Smokes existentes adaptados às etapas sem remover critérios; novo
  `scripts/pi-teacher-design-smoke.mjs` cobre interação e recuperação.

## Auditoria de movimento e acessibilidade

Skills consultadas: frontend-design, ui-ux-pro-max (busca específica de formulários
e foco de modal), web-design-guidelines, improve-animations (auditoria rápida dos
controles de maior uso), React composition e Playwright.

| Superfície / frequência                   | Constatação e decisão                                                                                                                               |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navegação/lista, dezenas de vezes por dia | Sem stagger nem movimento por item; seleção e hover em 160 ms. Links reais e aria-current.                                                          |
| Recolhimento ocasional                    | Layout muda imediatamente; ícone informa a mudança em 160 ms, sem animar width/grid continuamente. Nomes acessíveis permanecem no desktop compacto. |
| Diálogo ocasional                         | Entrada CSS de 200 ms, translateY de 8px e opacity; sem scale(0), blur ou atraso artificial. Fechamento nativo imediato para devolver foco.         |
| Etapas e validação                        | Indicador de borda 160 ms, mudança de etapa imediata com foco no heading. Etapas futuras desabilitadas. Não atrasar a validação.                    |
| Persistência                              | Status textual por resposta real; sem contadores, animações de sucesso inventadas ou falsos atrasos de salvamento.                                  |
| Menus/expandíveis existentes              | Controles nativos preservados; não recriar menus customizados apenas para animar.                                                                   |

Reduced motion elimina transformações/transições no escopo novo. Tab/Shift+Tab
ficam no diálogo, Escape respeita confirmação de descarte, foco retorna ao opener.
Ícones decorativos aria-hidden; controles com rótulos; foco visível pelos tokens.
Não há efeito contínuo, cursor customizado ou pacote de animação adicionado.

## Evidência e execução

Resultados finais e limitações são registrados abaixo após os testes.
Capturas e relatórios ignorados ficam em `output/playwright/teacher-design/`.
Antes: `before-empty.png`, `before-classroom.png`, `before-mobile.png` (Playwright
CLI; fixture própria). Depois: `after-classroom.png`, `after-mobile.png`,
`workspace-1440/768/320.png`, `authoring-1440.png`, `authoring-reduced-320.png`.
As capturas comparáveis da turma usam o mesmo banco/conta sintética; as capturas
populadas do smoke dedicado usam outra fixture isolada e são identificadas como tal.

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge
npm run pi:dev                 # fixture local; abrir http://127.0.0.1:5173/education
npm run pi:test:education      # projeto, marcos, rubrica, versões e HTTP real local
npm run pi:test:browser        # jornadas e regressão das outras áreas
```

Na fixture: teacher@example.test e student@example.test, senha pública de teste
`test-adult-only`. Não são credenciais hospedadas. Para o banco Supabase de
**desenvolvimento** já configurado, em terminal separado e porta livre:

```bash
npm run pi:dev:supabase        # http://127.0.0.1:5175/education; conta própria
```

Build/testes/lint no worktree cumulativo:

```bash
pnpm --filter @devleague/web-vite build
pnpm --filter @devleague/web-vite test
pnpm lint
# Smoke novo: TEST_DATABASE_URL deve apontar somente ao PostgreSQL local descartável.
node scripts/pi-teacher-design-smoke.mjs
```

A autorização restrita para bind/Chromium foi usada; o wrapper CLI precisou apontar
para o Chromium já instalado, pois não existe Google Chrome em /opt/google/chrome.
Nenhuma proteção global foi desativada. Validação de Auth usa emissor local; não
foi lida sessão pessoal nem executado teste de escrita no Supabase remoto.

## Resultados observados

| Verificação executada           | Resultado final                                                                                                                                                                                                                                                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build Vite                      | PASS; permanece aviso de chunks >500 kB, incluindo Monaco ~2,55 MB. Sem nova dependência.                                                                                                                                                                                               |
| Testes unitários do pacote Vite | 12 PASS, 0 FAIL, 0 SKIP.                                                                                                                                                                                                                                                                |
| `pnpm lint`                     | PASS, sem warnings.                                                                                                                                                                                                                                                                     |
| `git diff --check`              | PASS. Arquivos novos também formatados pelo Prettier do projeto.                                                                                                                                                                                                                        |
| `npm run pi:test:education`     | PASS: 22 checks HTTP e jornada real de projeto, marcos/reload, repositório, limites da rubrica, nota privada/publicada, nova versão e responsividade professor/aluno. Zero pageErrors.                                                                                                  |
| `npm run pi:test:browser`       | PASS: exercício completo com sessões separadas, matrícula, publicação, entrega, reload, feedback e progresso; regressão Talent/Monaco/portal preservada em 320/768/1440. Zero pageErrors.                                                                                               |
| Smoke dedicado do redesign      | PASS em 12 grupos: busca/filtro, biblioteca/histórico, nomes do sidebar compacto, teclado/foco/Escape, descarte, etapas, falha HTTP/retry sem duplicação, reload/publicação, três larguras, reduced motion, Switzer/acento e nove pares de contraste ≥4,5:1. Zero FAIL/SKIP/pageErrors. |
| Capturas antes/depois           | Executadas com Playwright CLI, visualizadas e comparadas. Capturas do smoke populado também inspecionadas.                                                                                                                                                                              |

Falhas iniciais foram registradas e corrigidas, não convertidas em skips: transição
para a última etapa podia submeter involuntariamente o botão reconciliado; filtro
precisou de nome acessível explícito; ciclo longo de Tab no modal podia alcançar o
chrome do navegador. O smoke final protege esses casos. A CLI também encontrou
um favicon.ico 404 já existente; não houve exceção JavaScript da aplicação.

Não executados neste incremento: browser pessoal com Supabase hospedado, novas
migrations, suíte completa de backend/Redis, Safari/Firefox e teste com leitor de
tela humano. Nenhuma migration ou código backend mudou. Autorização, persistência
e privacidade de notas foram exercidas pelos smokes de API/PG locais existentes.
Não se declarou auditoria WCAG completa ou produção pronta.

Limitações mantidas: rubricas e marcos ainda usam os campos textuais estruturados
já existentes; podem receber um editor visual dedicado em outro incremento. A lista
é da turma selecionada, não agrega entregas de toda a organização. Busca/filtro não
persistem após reload; navegação principal de Education preserva o histórico.
Mobile inicia a navegação recolhida; expandir revela turmas e criação de turma.
A biblioteca não inventa um catálogo externo. O aluno não recebeu redesign amplo.

Arquivos deste incremento: cinco arquivos de frontend (`main.jsx`,
`education-connected.jsx`, `education-assignment.jsx`, `teacher-workspace.jsx`,
`education-teacher.css`), dois smokes existentes atualizados, um smoke novo e este
documento. Nenhum outro arquivo de produto foi alterado nesta execução.
