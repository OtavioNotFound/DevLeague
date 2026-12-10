# 67 — Standard: acabamento local para a apresentação

> **Atualização 68:** visual aprovado e publicação autorizada pelo usuário. Estado, Preview e resultados finais no [checkpoint 68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). As menções abaixo a aguardar aprovação/publicação descrevem a rodada original. Não reabrir redesign.

10/12/2026. Primeira apresentação: **11/12**; entrega final: **18/12/2026**.
Branch `feat/standard-practice`, HEAD `20a2847f57557189feace91df6903489f9e026b2`.
**Somente local, sem commit, push ou deploy. Resultado final aguarda inspeção visual.**
Escopo ADR-011, RF-PRACTICE-003, RF-EDITOR-001, PI-ARENA-001, PI-SEC-001 e PI-EDU-001.

## Decisão e implementação

O usuário aprovou a Central de atividades de [66](66_STANDARD_ACTIVITY_CENTER.md)
como referência de Standard e autorizou harmonizar o shell e redesenhar as demos de
Arena e Comunidade. A Home não foi redesenhada novamente. Trabalho anterior preservado;
backup do diff anterior em `output/playwright/presentation-polish/pre-polish.diff`.

- `app-shell.jsx` aplica o mesmo shell a **todas** as rotas Standard: sidebar desktop
  216px, header 64px, conta, switcher Education, menu mobile e badge único de demo.
- `activity-center.css` compartilha o chrome aprovado por `.standard-shell`.
  `standard-shell.css` centraliza tokens carvão `#18181A`, sidebar `#101011`,
  superfície `#242426`, vermelho `#B11226`, foco e transições de 150ms. Switzer e
  logo originais preservados. Education mantém seu próprio shell e composição.
- `arena.jsx`/`standard-presentation.css`: preparação versus com painéis azul/cinza
  e vermelho, SVG original e confirmação derivada da máquina de estados existente.
  Desafio com enunciado/exemplo à esquerda e Monaco à direita; abaixo de 1024px
  empilha e começa pelo textarea acessível. A alternância preserva exatamente o texto.
  `CodeEditor.defaultEnhanced` é opt-in: os demais editores mantêm o padrão anterior.
  Encerramento oferece reinício e retorno; texto editado permanece consultável,
  com confirmação antes do descarte. **Sem execução, vencedor, score ou timer.**
- `community.jsx`: lista de perguntas primeiro; **Nova pergunta** abre o formulário
  e move o foco. Título, autor demonstrativo, data, respostas e marcação útil vêm
  exclusivamente do store local existente. Busca sem acentos e filtros sem resposta/
  com resposta útil só aparecem quando há perguntas. Estado vazio começa sem posts.
  Identidades independentes por aba, código inerte, limites de storage, ownership
  demonstrativo e proteção de texto pendente preservados. Nada importado das contas.
- Modo conectado conserva disponibilidade honesta de Arena/Comunidade e entrada
  deliberada na demo. Não há backend social nem matchmaking habilitado.

Nenhuma alteração em NestJS, PostgreSQL, Redis, Supabase/Auth, Socket.IO, migrations,
contratos, permissões, execução competitiva, lockfile, dependências ou hosting.
Os arquivos privados de ambiente continuam iguais aos hashes da recuperação 65.

## Validação executada

| Verificação | Resultado |
| --- | --- |
| `pnpm.cmd --filter @devleague/web-vite test` | **PASS: 66**, zero FAIL/SKIP; três casos novos para estado Arena/filtros locais |
| `pnpm.cmd exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm.cmd --filter @devleague/web-vite build` | **PASS**; aviso de bundles >500 kB, incluindo Monaco, permanece |
| `git diff --check` | **PASS** |
| `scripts/presentation-polish-browser-smoke.mjs` | **PASS**: fluxo completo real/demo e capturas em seis larguras |
| `scripts/standard-pillars-smoke.mjs` adaptado ao formulário sob demanda e Monaco desktop | **PASS**: regressão conectada/local, perfil, isolamento, texto inerte, storage e cinco larguras |
| Navegação por links reais, foco e Enter em todas as áreas Standard | **PASS**, 320/390/768/1024/1440/1920; relatório `navigation.json` |
| Home aprovada e Education desktop antes/depois | **PASS: PNGs idênticos byte a byte**, 1440×900 |
| Arena | **PASS**: preparação/confirmação/desafio/Monaco/textarea/encerramento/reinício; guarda de texto em navegação e reinício |
| Comunidade | **PASS**: vazio, formulário sob demanda, duas abas/identidades, pergunta/código/resposta/útil, busca/filtro, quota com texto preservado, isolamento e HTML inerte |
| Responsividade e acessibilidade pontual | **PASS**: seis larguras, sem overflow horizontal, drawer/Escape/foco, Enter, reduced motion sem transição |
| Sessão conectada de aluno e professor | **PASS condicionado ao relógio de teste**: login real, Education/switcher/refresh/abas/logout, guarda no editor sem escrita remota |
| Publicação e validação remota deste novo visual | **SKIP**, aguardando aprovação; Preview ainda contém a aplicação antiga |
| Leitor de tela, Safari/Firefox, carga/concorrência | **SKIP**, não executados nesta rodada |
| Gates/backend | **SKIP nesta rodada**, não alterados; a falha Windows histórica de caminho POSIX segue registrada em 65 |

Relatório principal: [report.json](assets/presentation-polish/report.json).
Relatório de navegação: [navigation.json](assets/presentation-polish/navigation.json).
Regressão dos pilares: [pillars.json](assets/presentation-polish/pillars.json).
Resultados detalhados/capturas de todas as larguras ficam em
`output/playwright/presentation-polish/`. A primeira tentativa falhou por nome
acessível do filtro incluir as opções do select; corrigido com rótulo explícito,
reexecutado com PASS. `attempt-1.json` preserva a falha; ela não foi ocultada.

**Condição operacional pendente:** Windows continua cerca de três horas adiantado.
Somente páginas conectadas do Playwright usaram `page.clock.setSystemTime` alinhado
ao header HTTPS do servidor. Contas, tokens e respostas foram reais. Nenhuma mudança
no relógio do Windows ou em Auth. Login normal exige sincronização da máquina com
administrador; as demos independem de login. Não apresentar esse PASS condicionado
como reparo do computador. Ver [65](65_COURSE_RECOVERY_2026_12_10.md).

## Capturas reais revisadas

Todas são screenshots da implementação local, não mockups. As conversas foram
criadas deliberadamente pela UI do teste em contexto isolado; não são atividade real.

- [Home desktop](assets/presentation-polish/home-1440.png) e [mobile](assets/presentation-polish/home-390.png).
- Arena: [preparação](assets/presentation-polish/arena-preparation-1440.png),
  [desafio Monaco](assets/presentation-polish/arena-challenge-1440.png),
  [encerramento](assets/presentation-polish/arena-completion-1440.png).
- Comunidade: [vazio](assets/presentation-polish/community-empty-1440.png),
  [lista](assets/presentation-polish/community-list-1440.png),
  [discussão](assets/presentation-polish/community-thread-1440.png).
- Mobile: [Arena preparação 390](assets/presentation-polish/arena-preparation-390.png),
  [desafio 320](assets/presentation-polish/arena-challenge-320.png),
  [encerramento 390](assets/presentation-polish/arena-completion-390.png),
  [lista 390](assets/presentation-polish/community-list-390.png),
  [discussão 320](assets/presentation-polish/community-thread-320.png).

## Checklist de apresentação — cerca de cinco minutos

1. Abrir **http://127.0.0.1:5173/home?mode=preview**. Vite permanece na porta 5173.
   Manter esta aba como fallback independente de login/rede. Conferir a hora do Windows
   antes de abrir a conta conectada. Não abrir arquivos de ambiente na projeção.
2. **Home → Praticar → desafio**: mostrar catálogo, temas, Coleções, edição e rascunho.
   Na demo, armazenamento é local. Na conta conectada, catálogo/rascunhos usam a API
   existente; isso não representa execução automática ou solução aceita.
3. **Arena**: simular confirmação, entrar, editar no Monaco, encerrar.
   Dizer: “Este é o formato demonstrativo do duelo; oponente simulado, sem partida
   online, judge, rating ou vencedor”. Não falar em matchmaking funcionando.
4. **Comunidade**: começar pelo vazio ou perguntas locais já criadas; Nova pergunta,
   responder em outra aba com a outra identidade, marcar útil na aba da autora.
   Dizer: “Os textos ficam neste navegador; contas reais não recebem estes posts”.
5. **Education** pelo switcher: mostrar experiências professor/aluno existentes.
   Na demo são fixtures; na conta conectada, sessão e turmas autorizadas são reais.
   Compartilhar sessão não transforma os dois produtos no mesmo workspace.
6. Voltar ao Standard, mostrar navegação consistente e mobile. Se a rede/login
   impedir o modo conectado, usar a demo e declarar essa limitação; não sugerir
   dados reais ou uma nova versão hospedada.

| Recurso | O que apresentar |
| --- | --- |
| Conta/autenticação/sessão e switcher | Reais no modo conectado; dependem de rede e hora correta |
| Catálogo, Coleções, rascunhos e Education autorizado | Integração existente real; demo usa dados separados |
| Monaco/textarea e proteção de alterações | Edição real de texto; não executa código |
| Arena | Demonstração local de estados e workspace |
| Comunidade | Perguntas/respostas locais com identidades fictícias; sem backend social |
| Preview protegido | UI anterior `c1f960d`; não contém este acabamento local |

Preview anterior: https://dev-league-5l5zs5kmd-otavio-moury-s-projects.vercel.app/home.
**Próximo passo: inspeção visual do usuário. Não publicar nem ampliar escopo.**

## Checkpoint remoto 68

Aplicação aprovada `d26f19e68af036713b9f7037803ae280c8c5410e`; Preview protegido READY: https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home. Código de produto preservado; handoff e relatórios publicados em [68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). [Roteiro sintético 69](69_PRESENTATION_DEMO_DATA.md) pronto. Não reabrir redesign nem apresentar Arena/Comunidade como serviços conectados.
