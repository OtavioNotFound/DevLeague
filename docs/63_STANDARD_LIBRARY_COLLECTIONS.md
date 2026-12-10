# 63 — Biblioteca Standard e coleções por tema

10/12/2026. Base verificada `c2bc38a`, implementação anterior `202bc56`, branch
`feat/standard-practice`, worktree `devleague-standard`, inicialmente limpo.
Escopo: RF-PRACTICE-003, RF-EDITOR-001, PI-SEC-001 e continuidade PI-EDU-001.

## Decisão vigente

A correção explícita do usuário substitui o **hub e os tiles de Standard** do
documento 62. Standard abre diretamente na Biblioteca compacta. São rejeitados
hub editorial, banner de desafio destacado, grade de cursos, números gigantes,
mockups brilhantes de cliente de jogo e landing repetida dentro da aplicação.
A separação Standard/Education do documento 62 continua válida.

Biblioteca é uma lista de desafios com título, até dois temas, dificuldade,
estado do rascunho e Abrir/Retomar. Linguagem aparece junto ao rascunho somente
quando ajuda a identificar a retomada. Não repetir todas as linguagens por linha.
Retomada curta existe somente com rascunhos reais. Busca, tema, dificuldade e
rascunhos combinam filtros; query preservada no refresh e atualizada na navegação.

Coleções são grupos de temas do catálogo integral, com descrição curta, símbolo
SVG original, quantidade e link para a mesma Biblioteca filtrada. Não são trilhas,
níveis, currículo, pré-requisitos, domínio ou conclusão. Não criar grupo vazio.
Contagens usam o catálogo completo carregado pelo adapter paginado existente;
desafio com vários temas pertence a vários grupos. Não agregar rascunhos como
se fossem desafios. Não introduzir métricas sem funcionalidade real.

## Composição e arquitetura

- `/practice`, `/home` e `/dashboard`: Biblioteca (aliases preservados).
- `/collections`: Coleções, com retorno autenticado e refresh pela mesma SPA.
- `/practice?draft=with`: Meus rascunhos; cada retomada mantém desafio/linguagem.
- `/practice/:id`: editor existente, Monaco/fallback/linguagem/save/conflito.
- `/education`: workspace preservado; conta/sessão/switcher compartilhados.
- `/`: landing pública separada e preservada.

Tokens: canvas #0a0a0a, superfícies #161618/#19191c, separadores #333337,
texto secundário #b4b4bc, ação principal #b11226, Switzer local e marca original.
Linhas alternam superfícies discretamente e têm hover/pressed/foco, sem elevação.
Coleções usam símbolos pequenos e campos alinhados, sem montanhas, arte de quests,
fluxogramas decorativos ou banners. Educação não recebe novos estilos de conteúdo.
Nenhuma dependência, TypeScript frontend, Next.js, contrato, banco ou backend novo.

Skills: frontend-design, ui-ux-pro-max, webapp-testing, checklist React e deploy
Vercel. A busca UX de densidade 9 recomendou app shell/tabela, aplicados ao fluxo;
fontes Inter, paleta verde e glow sugeridos foram descartados por contrariar a marca.

## Evidência e limitações desta sessão

**Verificado:** instruções/memória/código/rotas/adapters lidos; screenshot anterior
`docs/assets/products/standard-catalog-after.png` inspecionado. Os dois screenshots
LeetCode mencionados não chegaram como anexos acessíveis; o local foi solicitado.
Nenhum screenshot antigo foi apresentado como resultado novo.

| Comando/verificação | Resultado |
| --- | --- |
| `pnpm --filter @devleague/web-vite test` | 49 PASS, 0 FAIL, 0 SKIP; inclui 4 novos testes de coleções/rotas/paginação |
| `pnpm exec eslint apps/web-vite/src --max-warnings=0` | PASS |
| `pnpm --filter @devleague/web-vite build` | PASS; aviso existente de chunks Monaco >500 kB |
| `git diff --check` | PASS |
| `node --check` nos três smokes alterados/novo | PASS |
| `pnpm --filter @devleague/web-vite dev --host 127.0.0.1` | BLOQUEADO: `listen EPERM 127.0.0.1:5173` |
| `node scripts/library-browser-smoke.mjs` | FALHOU ao iniciar Chromium: `setsockopt: Operation not permitted`; nenhuma jornada executada |
| Conector de navegador | Indisponível: `The browser access host is unavailable` |

**Não executado nesta versão:** inspeção visual após implementação; screenshots
Biblioteca/Coleções/retomada/mobile/editor; layouts 1440/1024/768/390/320; teclado
real; ausência de overflow e erros de console; sessão/refresh/autenticação real;
Monaco/save persistido no servidor; proteção de saída com texto pendente;
regressão Education no navegador; estados loading/error/vazio no browser.
Os testes unitários de edição/conflitos persistem passando, mas não substituem
aceite no navegador. Evidências da rodada 62 se referem à implementação anterior.

## Retomada da validação

Em ambiente com servidor/navegador disponíveis, manter o frontend rodando e executar:

```bash
pnpm --filter @devleague/web-vite dev --host 127.0.0.1
node scripts/library-browser-smoke.mjs
RUN_SITE_DRAFT_WRITE=true node scripts/site-session-browser-smoke.mjs
node scripts/product-layout-smoke.mjs
```

`library-browser-smoke.mjs` verifica links/contagens das coleções, busca combinada,
filtros/refresh, cinco larguras, teclado e Education com conta sintética existente.
As capturas são gravadas em `output/playwright/library/`. Os dois smokes existentes
foram adaptados à Biblioteca; o de sessão preserva seus asserts reais de
Monaco/rascunho/save/saída/conta e restaura o texto sintético original após escrita.
Não conte uma falha no launch como teste de fluxo executado. Reinspecionar as
capturas, corrigir composição e só então registrar aceite visual. Verificar ainda
catálogo vazio, erro/loading/retry e coleções vazias em cenário de teste identificado.

A entrega não tem aceite visual completo enquanto os itens acima permanecerem
pendentes. Main, marcos e configuração privada devem continuar preservados.
