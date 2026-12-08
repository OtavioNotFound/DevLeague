# 51 — Standard: primeira jornada individual

> Continuação: [52 — rascunhos sincronizados](52_STANDARD_SYNCHRONIZED_DRAFTS.md). Este documento registra o primeiro incremento demonstrativo.

Incremento de desenvolvimento de 08/12/2026. Demonstração explícita, sem execução
ou avaliação de código. Implementação isolada na branch `feat/standard-practice`.

## Recuperação e escopo

O checkout original `~/.codes/NERDFUDIDO/DevLeague`, em `main`/`e0a3819`, tinha
alterações locais em configuração, README, lockfile, scripts e documentação.
Essas alterações foram preservadas integralmente. O fetch confirmou
`origin/hosting/render-pilot` em `e120b6e43f96f13019c007fed6f0cfad3c5beb12`.
O trabalho usa um novo worktree `/tmp/devleague-standard`, baseado nesse commit.
Nenhum merge, reset, clean, alteração de main ou deploy foi realizado.
O tag anotado `v0.1.0-education-mvp` continua apontando a
`7456309a04c1b9521c001fb49313e942ea193a8c`.

DLB-12 estava aberta, somente com `codex:pending`, sem comentários de execução.
A inspeção local não encontrou worker de implementação ativo. A label pendente
foi removida e a tomada pela sessão interativa foi registrada na issue antes
de implementar. Nenhum bridge ou coordenador foi iniciado.

Este pedido aprova explicitamente o recorte Standard e React no Vite, alinhado
ao ADR-011. A direção antiga de avaliação/migração não foi reescrita como fato
consumado. RF-PROBLEM-001/002 e RF-PRACTICE-003 orientam descoberta, exemplos e
filtros **demonstrativos**; este catálogo não comprova publicação/exposição real
(RF-PROBLEM-003) nem integra esses requisitos ao servidor. RF-EDITOR-001 é
atendido neste recorte somente para JavaScript. RF-PRACTICE-001/002 (Run/Submit)
permanecem fora do incremento, assim como Arena/rating, Talent e Developers.

## Arquitetura e reutilização

Atual: Education em JavaScript ES modules/React 19/Vite 7, NestJS/TypeScript,
PostgreSQL, Supabase Auth, Redis/Socket.IO e legado Next.js separado.
Desejada para Standard: o mesmo Vite/React/JavaScript e CSS existente, com dados
separados da apresentação. Não há frontend TypeScript ou dependências Next.js
novas, migrations, mudança de backend, auth ou infraestrutura.

- `main.jsx`: router existente por History API, links nativos e foco no main.
  O efeito de foco também observa o caminho, inclusive entre páginas de Practice
  que compartilham o mesmo título. A landing recebeu somente o link Standard.
- `ui.jsx`: marca SVG existente preservada no shell. Switzer local e tokens da
  identidade aprovados foram reutilizados. Controles usam as classes existentes.
- `code-editor.jsx`: mesmo CodeEditor de Education; descrição contextual opcional,
  label associada ao textarea, cópia corrente do modelo e realce JavaScript
  carregado sob demanda. O texto simples é a entrada padrão e o fallback;
  “Usar Monaco” ativa o editor avançado. Falha de importação recupera o textarea.
- `standard.jsx`/`standard.css`: painel, catálogo, workspace e CSS sob `.standard`.
  A única mudança no CSS global permite quebrar a navegação superior em 320 px.
- `practice-data.js`: seis desafios originais de viagem/logística, com IDs estáveis,
  versão, dificuldade, temas, JavaScript, starter, limites e dois exemplos cada.
- `practice-drafts.js`: repositório local injetável, sem dependência de UI ou auth.
- Nenhuma dependência ou lockfile alterado. pnpm 11.16.0; ambiente Node 26.13.0
  satisfaz Node >=24 do workspace, mas gera aviso do backend que pede `24.x`.

Skills instaladas efetivamente consultadas: frontend-design, ui-ux-pro-max
(incluindo busca de direção visual), web-design-guidelines, React best practices
e Playwright. As sugestões de novas fontes/paletas foram subordinadas à identidade
Switzer/carvão/vermelho do projeto. Não foram usados agentes paralelos.

## Rotas e comportamento

| Rota | Funcionalidade |
| --- | --- |
| `/dashboard` | Introdução, começar/retomar último rascunho, três sugestões, lista de rascunhos e reset geral confirmado |
| `/practice` | Seis desafios, busca por título/tema sem distinguir acentos, dificuldade e tema combináveis, reset, resultados vazios e indicação de rascunho |
| `/practice/:challengeId` | Enunciado, exemplos públicos, Monaco/textarea, salvar, restaurar com confirmação e retorno ao catálogo |
| `/practice/inexistente` | Recuperação por link para o catálogo, sem tela vazia |

Os seis IDs são `conta-da-expedicao`, `bagagem-a-bordo`, `passos-da-trilha`,
`etiqueta-de-destino`, `suprimentos-em-falta` e `diario-de-viagem`.
Busca usa `?query=&difficulty=&topic=`; filtros são refletidos no URL e restaurados
na volta pelo histórico. Rotas diretas, refresh, voltar/avançar e foco foram
verificados no Vite. Não se alterou hosting; publicação futura requer preservar
o fallback de SPA já configurado no ambiente de destino.

Desktop mostra enunciado/editor em duas colunas. Abaixo de 1024 px, botões
Enunciado/Editor alternam seções mantendo os componentes montados. Texto não se
perde na troca, inclusive com Monaco. Tab sai de ambos os editores. O link “Pular
editor” permite acesso às ações. Sem animação nova; reduced motion é respeitado.
Texto primário sobre CTA vermelho tem contraste calculado de 6,22:1; texto
secundário sobre superfície, 8,81:1; foco sobre canvas, 11,21:1. O contorno dos
inputs Standard usa token local mais claro para não depender de borda de baixo
contraste. Isso não equivale a uma auditoria WCAG integral.

## Rascunhos reais no navegador; conteúdo demonstrativo

A coleção é sintética e independente de salas, alunos, entregas e notas. Não há
chamada à API Standard, autenticação de Standard nem fallback silencioso de
requisições reais para fixtures. O aviso permanente explica a indisponibilidade
de persistência Standard no servidor e o escopo do navegador. Não há Run, Submit,
Accepted, conclusão, streaks ou rating. Salvar nunca resolve o desafio.

Chave: `devleague:standard:demo:v1:<challengeId>:javascript`. Payload:
`version`, `challengeVersion`, `challengeId`, `language`, `code`, `savedAt`.
Gravação explícita por “Salvar rascunho”, limitada a 20.000 caracteres. Conteúdo
é tratado como texto; não é avaliado, executado ou interpretado como HTML.
Rascunho salvo reaparece após refresh. Alterações não salvas permanecem em memória
na navegação interna desta sessão, inclusive ao sair de Standard; sair/recarregar
com alterações pendentes aciona a proteção nativa de descarte do navegador.

JSON malformado, versões incompatíveis, IDs/idioma divergentes, datas inválidas,
quota ou storage bloqueado geram recuperação explícita. Dados corrompidos não são
apagados silenciosamente. Salvar novamente pode substituir o registro inválido;
restaurar o código inicial remove somente a chave daquele desafio. Reset geral
percorre somente as seis chaves de Standard. Se a remoção falhar, o texto atual
é preservado e a falha permanece visível. Código acima do limite no Monaco não
é truncado: fica em memória e não é gravado. A UI orienta copiar o código antes
de fechar se a gravação falhar. Não há sincronização entre contas/dispositivos
nem resolução de conflitos entre abas. Armazenamento privado/limpeza do navegador
pode remover os rascunhos. Não inserir dados pessoais, secrets ou dados Education.

## Verificação desta sessão

- `pnpm install --frozen-lockfile`: PASS, sem mudança de dependências/lockfile.
- `pnpm --filter @devleague/web-vite test`: 22 PASS, zero falhas/skips; inclui
  nove testes novos de filtros, conteúdo, save/restore, isolamento, reset,
  corrupção/versão, quota/bloqueio, ordem de retomada e limite de tamanho.
- `pnpm exec eslint apps/web-vite/src apps/web-vite/vite.config.js --max-warnings=0`:
  PASS. Não existe typecheck separado neste frontend JavaScript; build Vite
  verifica transformação de JSX e resolução dos módulos.
- `pnpm --filter @devleague/web-vite build`: PASS; avisos de chunks grandes do
  Monaco permanecem. O realce de JavaScript também é carregado sob demanda.
- `node apps/web-vite/scripts/standard-browser-smoke.mjs`: PASS no Chromium local,
  sem mock de API Standard e com zero requisições Standard à API. Inclui jornada
  completa, Monaco real/Tab, refresh, links diretos, histórico/foco, filtros,
  mobile, reset/cancelamento, storage corrompido/bloqueado e falha de importação
  do Monaco induzida somente para verificar fallback. Zero pageerrors finais.
- Smokes existentes `pi-education-product-smoke.mjs` e
  `pi-education-contract-smoke.mjs`: PASS, incluindo revisão/publicação manual,
  autoria, exercício/projeto, Monaco, teclado e 320/768/1440. O segundo é teste de
  apresentação com HTTP simulado para TEACHER e STUDENT, não integração real.
  Chrome de sistema está ausente; a consulta inicial a `channel: chrome` falhou.
  Foram executadas cópias temporárias ignoradas em `output/playwright/`, trocando
  apenas `chromium.launch({channel:'chrome'})` por `chromium.launch()`.
  Para o contrato, Vite separado em 5174 usa URL e chave **sintéticas**:
  `VITE_SUPABASE_URL=https://standard-contract.supabase.co` e
  `VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_synthetic_contract_only`.
  A cópia também troca porta e storage key para `sb-standard-contract-auth-token`.
  Nenhuma configuração privada ou conta hospedada foi copiada ou utilizada.
- `git diff --check` e revisão do conteúdo staged: PASS antes do commit.

Falha funcional encontrada e corrigida: overflow da navegação em 320 px após
adicionar Standard. Testes intermediários também ajustaram seletores de label e
o padrão da URL de importação otimizada do Vite para induzir a falha do Monaco.
A carga de realce foi simplificada para evitar cancelamento durante descarte.
A execução final é a evidência, sem HMR concorrente de implementação.

Integrações PostgreSQL/Redis: SKIP, sem TEST_DATABASE_URL/TEST_REDIS_URL
descartáveis utilizadas. Jornada hospedada Education/Supabase: NÃO EXECUTADA
nesta sessão; o documento 50 registra a evidência anterior, que não foi revalidada.
Firefox, Safari, leitor de tela e pesquisa com usuários: NÃO EXECUTADOS.

Capturas e JSON completos locais: `output/playwright/standard/`. Representantes
sanitizados estão em `docs/assets/standard/`: dashboard com retomada, catálogo,
workspace com Monaco, workspace de 320 px e `report.json`. Todos mostram exemplos
sintéticos. Capturas foram inspecionadas visualmente.

## Próximo incremento e contratos propostos (não implementados)

1. Integrar catálogo autenticado existente `GET /problems` e `GET /problems/{id}`
   com estados de erro/loading próprios. Não misturar IDs locais com UUIDs do
   catálogo. A abertura real deve preservar o registro de exposição do servidor.
2. Propor `GET /me/practice/drafts`,
   `GET|PUT|DELETE /me/practice/drafts/{problemVersionId}/{language}`. O usuário
   vem do JWT validado no servidor; nunca do body. PUT recebe `{source, revision}`;
   retorno `{problemVersionId, language, source, revision, updatedAt}`; conflito
   de revisão retorna 409. GET de lista deve trazer metadados mínimos e paginação,
   sem expor código de terceiros. Limites de bytes, rate limits, autorização por
   dono, retenção/exclusão, versionamento do problema e estratégia de conflito
   exigem contrato/testes antes de persistir. Rascunho não altera progresso/rating.
3. Migração de rascunho local para conta somente por ação explícita, com prévia e
   confirmação de conflito, sem envio automático de todo o localStorage.
4. Progresso sincronizado, Tracks e Projetos individuais ficam em incrementos
   futuros. Execução/avaliação exige mecanismo seguro e autoritativo validado;
   salvar um texto não fornece evidência de competência.

## Operação e entrega

Execute `pnpm dev:pi` na branch. Prévia local:
`http://localhost:5173/dashboard`. O processo foi deixado disponível ao término.
O worktree em `/tmp` é temporário; a branch enviada permite recuperação em outra
pasta. Nenhuma alteração foi mesclada em `hosting/render-pilot` ou `main`.
O commit/push verificados e o encerramento da DLB-12 constam do handoff da sessão
e da própria issue. Não há implantação automática solicitada por este trabalho.
