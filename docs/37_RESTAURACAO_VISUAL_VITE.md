# 37 — Restauração da identidade visual do Vite — 08/12/2026

A implementação continua no worktree cumulativo `bridge/task-5`, em
`/home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge/state/worktrees/task-5`.
O HEAD e0a3819 continua sendo apenas a base: o trabalho está não commitado.
O checkout original, o legado e os checkpoints anteriores foram preservados.

## Referência e tokens recuperados

A autoridade visual é a implementação de `apps/web/app/redesign.css`,
`apps/web/components/brand.tsx`, `ui.tsx`, `landing-page.tsx`, `app-shell.tsx`,
`schools-shell.tsx`, `schools-workspace.tsx` e `app/schools/schools.css`.
A proposta azul histórica do documento 12 foi anotada, não reescrita como atual.

| Token | Valor original reutilizado |
| --- | --- |
| canvas | `#0a0a0a` |
| surface / surface-2 / surface-3 | `#151515` / `#202020` / `#292929` |
| line / line-strong | `#262626` / `#484848` |
| text / muted / muted-2 | `#f1f1ef` / `#b4b4b4` / `#949494` |
| accent | `#b11226` |
| focus | `#e6b7bf` |
| success / warning / danger | `#b7d99a` / `#e5b660` / `#ee8991` |

Switzer 400/500/600 usa os arquivos locais existentes do legado, empacotados pelo
Vite; não há fonte remota nem dependência adicionada. Marca SVG e wordmark foram
portados para React/JavaScript. Botões em cápsula, headings de peso 500, tracking
editorial, superfícies neutras e bordas discretas seguem os padrões existentes.
Os aliases `surface-raised` e `control-line` mantêm compatibilidade com os componentes.

## Implementação e funcionalidade preservada

- `/` agora é uma landing pública própria: “Seu código. Seu próximo nível.”,
  Education/Talent/Platform API, Arena secundária e exemplo explicitamente ilustrativo.
- `ui.jsx` compartilha marca, links de ação e destaque de código por nós React.
  Texto inserido não é interpretado como HTML.
- A folha compartilhada cobre navegação, formulários, listas, diálogos, estados,
  feedback, layouts responsivos, teclado, foco e reduced motion.
- Education mantém modos conectado/prévia separados, professor/aluno, matrícula,
  atividades, publicação, entrega, revisão, feedback e progresso.
- Talent mantém empresa/candidato, convites, consentimento, entrega e revisão.
- O portal mantém contratos reais versus simulação, cópia de exemplos e playground;
  recebeu navegação interna e cores de sintaxe discretas.
- Monaco continua opcional e carregado sob demanda, com tema DevLeague e textarea
  alternativo. Código continua sendo texto para revisão humana, sem execução.

Nenhum contrato HTTP, autenticação, regra de autorização, migration ou backend foi
alterado nesta correção. Não houve commit, push, merge, deploy ou nova sessão autônoma.

## Arquivos modificados nesta correção

1. `apps/web-vite/src/main.jsx`
2. `apps/web-vite/src/styles.css`
3. `apps/web-vite/src/ui.jsx` (novo)
4. `apps/web-vite/src/landing.jsx` (novo)
5. `apps/web-vite/src/code-editor.jsx`
6. `apps/web-vite/src/platform-api.jsx`
7. `scripts/pi-browser-smoke.mjs`
8. `scripts/pi-visual-smoke.mjs` (novo)
9. `docs/12_DESIGN_SYSTEM.md` (nota de referência histórica)
10. `docs/37_RESTAURACAO_VISUAL_VITE.md` (este relatório/handoff)

Backups e manifestos antes/depois estão no bridge em `state/upgrades/visual-*`.
O checkpoint final fica em `state/checkpoints/visual-identity-2026-12-08/final`.
Os inventários incluem também todo o progresso anterior, não apenas estes arquivos.

## Evidências executadas

- `pnpm --filter @devleague/web-vite build`: PASS. O aviso de chunk grande do
  Monaco permanece; editor é importado dinamicamente. Não foi ocultado o aviso.
- `pnpm --filter @devleague/web-vite test`: 12 PASS, zero falhas ou skips.
- `pnpm lint`: PASS, zero warnings.
- `node scripts/pi-visual-smoke.mjs`: PASS no Chromium real. Compara Next legado
  renderizado e Vite, tokens exatos, SVG, Switzer carregada e cinco rotas em
  320/768/1440 px, sem overflow. Também captura as prévias, valida skip link,
  foco na mudança de rota, diálogo/Escape/restauração de foco e reduced motion.
  Os quatro pares de texto principais, secundário, legenda e CTA vermelho
  têm contraste calculado >= 4,5:1.
- No bridge, `npm run pi:test:browser`: PASS com contas sintéticas separadas,
  API real e PostgreSQL descartável; Education e Talent persistem após reload,
  feedback privado/publicado, consentimento/revogação, Monaco e literalidade do
  playground. Erro HTTP 503 controlado e recuperação via atualização também PASS.
  Zero pageerrors. As capturas reais foram inspecionadas durante a implementação.

Capturas e JSON: `output/playwright/visual-identity/` (legado, landing e cinco
rotas, desktop/tablet/mobile), `output/playwright/education-teacher-connected.png`,
`education-student-feedback.png`, `talent-candidate-connected.png` e
`education-server-error.png`. O relatório da regressão é `output/playwright/report.json`.

Não executados nesta correção: Supabase hospedado, auditoria por leitor de tela,
Safari/Firefox e suíte completa do backend/bridge. Não são declarados PASS.
As suítes visuais/funcionais executadas não têm testes pulados. As integrações
locais usam issuer JWT controlado, não comprovam integração Supabase hospedada.
Não há diferença visual crítica identificada nas capturas; componentes complexos
continuam sujeitos a revisão de usabilidade, especialmente formulários longos.
O contraste dos pares de texto não equivale a uma auditoria WCAG completa.

## Como visualizar

Somente frontend, sem credenciais e com prévias em memória explicitamente separadas:

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge/state/worktrees/task-5
pnpm --filter @devleague/web-vite exec vite --host 127.0.0.1 --port 5175 --strictPort
```

Abra `http://127.0.0.1:5175/`. Education e Talent oferecem “Prévia em memória”.
O modo conectado exige configuração local válida; não simula persistência se ausente.

Para o piloto conectado com PostgreSQL descartável e emissor de teste já preparados:

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge
npm run pi:dev
```

Abra `http://127.0.0.1:5173/`. Contas sintéticas:
`teacher@example.test` e `student@example.test`, senha pública de fixture
`test-adult-only`. Não usar dados reais. Se a porta estiver ocupada por uma instância
anterior, use o terminal dessa instância ou encerre-a normalmente com Ctrl+C.
Não mate processos desconhecidos.

Reproduzir a validação visual exige o build legado disponível:

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge/state/worktrees/task-5
pnpm --filter @devleague/web build
node scripts/pi-visual-smoke.mjs
```

O smoke sobe temporariamente o legado em loopback:3317 e Vite em porta disponível,
e encerra somente seus próprios servidores/navegador. Precisa de Chromium instalado
e permissão local para bind/navegador; nesta sessão houve autorização restrita,
sem desativar sandbox globalmente. Nenhuma nova janela de oito horas foi iniciada.

Próximos incrementos devem manter estes tokens e a revisão humana, concluir a
validação com Supabase de desenvolvimento e aprimorar usabilidade sobre os fluxos
existentes. Education/Talent/API seguem prioritários; gates competitivos continuam fechados.
