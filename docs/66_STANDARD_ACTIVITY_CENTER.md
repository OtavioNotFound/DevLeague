# 66 — Central de atividades Standard — revisão visual local

> **Atualização 68:** visual aprovado e publicação autorizada pelo usuário. Estado, Preview e resultados finais no [checkpoint 68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). As menções abaixo a aguardar aprovação/publicação descrevem a rodada original. Não reabrir redesign.

> Atualização 67: o usuário aprovou visualmente esta Home. Sua composição permanece
> preservada; [67](67_STANDARD_PRESENTATION_POLISH.md) estende o shell ao Standard
> e harmoniza Arena/Comunidade. Publicação continua pendente de aprovação do resultado
> final. As afirmações abaixo de chrome exclusivo e ausência de aprovação são históricas.

10/12/2026. Branch `feat/standard-practice`, base `20a2847f57557189feace91df6903489f9e026b2`.
Escopo ADR-011 / RF-PRACTICE-003 / RF-EDITOR-001 / PI-SEC-001 / PI-EDU-001.
**Implementação somente local; aguardando aprovação visual. Sem commit, push ou deploy.**

## Direção fornecida e escopo

O usuário forneceu `Downloads/DevLeague-Standard-design.zip`, extraído sem sobrescrever
arquivos para `C:\Users\Aluno 27\Downloads\DevLeague-Standard-design`.
`CODEX-DESIGN-PROMPT.md` foi lido integralmente. O documento solto em Downloads e o
documento do pacote têm SHA-256 idêntico:
`42d0cbd7f4b80ac9374354eb541d822990f8ccb26e3e0087d5289aa86b2caefd`.
As referências desktop 1440×900 e mobile 390×1440 foram abertas e inspecionadas,
assim como os três SVGs. Cópias locais dos SVGs têm hashes iguais aos originais.

A decisão substitui **somente a Home em três links horizontais** da rodada 64.
Biblioteca/Coleções 63, editor, guards, conta, autenticação, produtos e Education
continuam preservados. O pedido autoriza esta composição; o resultado implementado
ainda precisa da aprovação visual do usuário antes de qualquer publicação.

## Implementação

- `/home`: heading compacto, Prática e Arena em proporção 7/5, desafios reais,
  temas existentes, demonstração de comunidade e faixa de rascunho.
- Em 1440: sidebar 216px, header 64px, conteúdo em x=248, painéis em y=172,
  aproximadamente 666×258 e 476×258. Faixa de rascunho em y=767.
- Em 390: margem 14px, Prática 362×244, Arena 362×258 e ordem da referência.
  Em 1920, conteúdo limitado e centralizado; em 1024/768, painéis empilhados
  para manter a separação de texto e arte. Sem overflow em 320.
- Switzer e logo originais. SVGs locais decorativos com `alt=""` e `aria-hidden`.
  Sem screenshot como interface, fontes externas ou novas dependências.
- Chrome da Home condicionado à classe `activity-home-shell` no shell compartilhado.
  Um badge de demo no header somente em preview; Education no topo/menu mobile;
  rodapé lateral apenas com acesso ao site. Outros workspaces conservam o chrome anterior.
- `ConnectedBody` passa catálogo real, loading, erro e retry à Home. A apresentação
  não importa fixtures; catálogo vazio/erro/loading nunca usa desafios da demo.
  A demo passa explicitamente sua coleção existente.
- Três desafios no máximo e quatro temas reais, derivados do catálogo completo.
  IDs, dificuldades, linguagens, filtros e `mode=preview` seguem os contratos existentes.
  A linguagem aparece na linha quando há uma só; desafios com várias linguagens
  deixam essa escolha para o editor, evitando repetir cinco nomes em cada linha mobile.
- Rascunho salvo usa timestamp real e linguagem. Trabalho pendente tem prioridade
  para preservar a navegação existente, identificado como **não salvo**, sem inventar
  data ou conclusão. Ao carregar, a faixa anuncia a consulta; não afirmar retomada pronta.
- As CTAs Arena/Comunidade entram deliberadamente em `?mode=preview`, passando pelo
  guard de texto pendente. Não há matchmaking, resultado, ranking ou backend social novo.

## Arquivos de implementação e verificação

| Arquivo | Alteração |
| --- | --- |
| `apps/web-vite/src/activity-center.jsx` | Composição semântica da Home e estados visíveis |
| `apps/web-vite/src/activity-center.css` | Composição e chrome exclusivos da Home, responsividade/foco/reduced motion |
| `apps/web-vite/src/activity-center.js` | Seleção de catálogo/temas, destinos e retomada sem fallback fictício |
| `apps/web-vite/src/activity-center.test.js` | Sete testes focados novos |
| `apps/web-vite/src/assets/activity-center/*.svg` | Três artes fornecidas, sem modificação |
| `standard.jsx`, `standard-area.jsx`, `app-shell.jsx`, `main.jsx` | Integração pontual com os componentes/rotas existentes |
| `scripts/activity-center-browser-smoke.mjs` | Aceite da Home, modo real/demo e estados simulados identificados |
| `scripts/site-session-browser-smoke.mjs`, `standard-pillars-smoke.mjs`, `product-layout-smoke.mjs` | Seletores/assertions de Home atualizados para a composição vigente |

## Validação desta implementação

| Verificação executada | Resultado |
| --- | --- |
| `pnpm.cmd --filter @devleague/web-vite test` | **63 PASS**, 0 FAIL, 0 SKIP; sete novos, 56 existentes |
| `pnpm.cmd exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm.cmd --filter @devleague/web-vite build` | **PASS**, aviso herdado de chunks Monaco >500 kB |
| `git diff --check` e `node --check` nos smokes alterados/novo | **PASS** |
| `activity-center-browser-smoke.mjs` | **PASS** real/demo: seis larguras, geometria da referência, teclado/foco, drawer/Escape, reduced motion, navegação e guards |
| Estados HTTP identificados no smoke da Home | **PASS**: loading, 503/retry, vazio real sem fallback, título longo em 390/320; não representam dados hospedados |
| Comparação antes/depois de Biblioteca, Coleções e Education | **PASS: PNGs idênticos byte a byte** em 1440×900, contextos demo equivalentes |
| Contraste dos textos visíveis da Home/demo | **PASS**: 42 amostras, menor relação medida 7,04:1; não equivale a auditoria assistiva completa |
| Sessão conectada local completa, escrita Standard sintética opt-in | **PASS**: professor/aluno, sessão/switcher/refresh/abas/logout, cinco larguras Education, Monaco/save/refresh e restauração do texto original |
| `standard-pillars-smoke.mjs` atualizado para a Home vigente | **PASS**: navegação real, perfil, isolamento, comunidade em duas abas/útil/storage/segurança de texto, Arena/Monaco e cinco larguras; zero chamadas competitivas/sociais |
| `product-layout-smoke.mjs` | **PASS**: Biblioteca/Coleções/editor/Monaco e Education professor/aluno em cinco larguras, dados reais, somente leitura, zero erros inesperados |
| Repetição da suíte de sessão hospedada, aplicação antiga `c1f960d` | **PASS integral em uma tentativa nesta rodada**, sem `ERR_NETWORK_CHANGED`, rascunho sintético restaurado; não valida a nova UI local |

Resultados completos, geometria, comparações, condição de relógio e histórico de
falhas intermediárias: `output/playwright/activity-center/verification.json`.

**Condição do Windows:** a diferença de aproximadamente três horas no relógio,
registrada em [65](65_COURSE_RECOVERY_2026_12_10.md), permanece. Nos testes conectados,
somente os browsers Playwright tiveram `page.clock.setSystemTime` alinhado ao header
HTTPS do servidor. Tokens/dados/respostas conectados foram reais; não houve mudança
de Auth, política de segurança ou hora do Windows. O navegador comum deste computador
ainda depende de sincronização da hora com administrador para autenticação confiável.
As demos independentes não precisam dessa condição de relógio ou de login.

Falhas intermediárias observadas e corrigidas durante a validação:

- A máscara de screenshot também cobria o painel de conta fechado e distorcia a
  comparação da Biblioteca; restringida ao painel aberto. A comparação final é idêntica.
- A suíte anterior esperava o banner antigo da Home e o heading `Início`; seus seletores
  agora conferem o badge e `Central de atividades`, mantendo os asserts funcionais.
- A retomada precisa aguardar o link **Retomar desafio**, após carregar o catálogo,
  em vez de selecionar o link temporário da faixa durante loading. O assert de
  desafio/linguagem/texto foi mantido e a suíte completa passou na repetição.
- Inspeção manual encontrou overlap do logo no header com drawer aberto. O botão
  mantém rótulo visual compacto, nome acessível de fechar e estado expandido; revalidado.

Essas falhas de harness e de composição não são falhas de rede nem foram contadas
como aprovação antes das correções. Os relatórios intermediários de sessão permanecem
em `local-session/` e `local-session-retry/`, além de `local-session-final/` aprovado.

## Capturas reais e comparação visual

Diretório local: **`output/playwright/activity-center/`** (ignorado pelo Git).

- [Preview 1440×900](../output/playwright/activity-center/home-preview-1440.png)
- [Conectado 1440×900](../output/playwright/activity-center/home-connected-1440.png)
- [Mobile 390](../output/playwright/activity-center/home-preview-390.png)
- [Conectado mobile](../output/playwright/activity-center/home-connected-390.png)
- [Vazio — simulação HTTP identificada](../output/playwright/activity-center/state-empty-1440.png)
- [Erro — simulação HTTP identificada](../output/playwright/activity-center/state-error-1440.png)
- [Drawer aberto](../output/playwright/activity-center/home-drawer-390.png)
- [Comparação desktop lado a lado](../output/playwright/activity-center/comparison-desktop.png)
- [Comparação mobile lado a lado](../output/playwright/activity-center/comparison-mobile.png)

As capturas antes/depois e as variantes foram efetivamente abertas e inspecionadas.
A comparação respeita os SVGs fornecidos, fonte existente, dados reais e diferenças
necessárias de estado; não declara equivalência de pixels com o mockup estático.
A anotação editorial do rodapé da referência não foi adicionada à aplicação.

## Limites e entrega local

Frontend continua em **http://127.0.0.1:5173/home?mode=preview**; modo conectado em
`/home`. O Preview hospedado existente continua na aplicação antiga **`c1f960d`**:
uma aprovação de sua suíte não valida remotamente esta Home inédita.
Não foi criado deployment, feito push, merge, mudança de plano/infraestrutura,
migration, alteração de backend, contrato ou gate competitivo.
Arquivos privados e alterações locais anteriores da recuperação foram preservados.

Não reexecutados nesta rodada: gates backend (sem alteração; limite Windows em 65),
Safari/Firefox, leitor de tela, expiração natural de sessão, carga, projeto Education
novo completo ou publicação/envio de avaliação Education. Os testes de escrita
Standard usam somente contas sintéticas existentes e restauram o rascunho original.

Skills: checklist React disponível aplicado; frontend-design/ui-ux-pro-max/animate/
Playwright como skills não estavam instaladas. Usados Playwright existente, inspeção
real das referências e skill de verificação já carregada, sem instalar frameworks.
**Aguardar inspeção visual do usuário. Não publicar antes de aprovação explícita.**

## Checkpoint remoto 68

Aplicação aprovada `d26f19e68af036713b9f7037803ae280c8c5410e`; Preview protegido READY: https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home. Código de produto preservado; handoff e relatórios publicados em [68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). [Roteiro sintético 69](69_PRESENTATION_DEMO_DATA.md) pronto. Não reabrir redesign nem apresentar Arena/Comunidade como serviços conectados.
