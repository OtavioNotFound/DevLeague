# 28 — Avaliação de migração do frontend

Data: 07/12/2026. Status: avaliação concluída; implementação depende de decisão.
Preferência autorizada: JavaScript ES202x + HTML5 + CSS3 + ES modules, sem React,
sem Next.js e sem TypeScript obrigatório no frontend. Backend permanece inalterado.
Esta avaliação atende à preservação de contratos (instrução 18), ADR-001/005/007,
RNF-A11Y e requisitos de editor/realtime. Não altera ADRs aceitas silenciosamente.

## Inventário

O workspace possui API NestJS, worker, matchmaker e seis pacotes compartilhados.
Next.js está concentrado em apps/web, scripts/builds web e vercel.json. O backend
não depende de Next.js nem React. Contratos TypeScript podem continuar no backend;
JSDoc com import de tipos é opcional no cliente JavaScript.

Rotas atuais (o ponto representa /):

- `/`
- `/:username`
- `/demo`
- `/demo/x1`
- `/forgot-password`
- `/home`
- `/login`
- `/matches/:id`
- `/matches/:id/result`
- `/onboarding`
- `/play/queue`
- `/practice`
- `/practice/problems/:id`
- `/privacy`
- `/reset-password`
- `/schools`
- `/settings`
- `/signup`
- `/terms`

Layout raiz fornece metadata, fontes e CSS. next/link, next/navigation, params
assíncronos, notFound e guards de sessão exigem substitutos. React hooks gerenciam
sessão, catálogo, fila, polling, arena e escolas: não é troca simples de bundler.

## Mapa de dependências e substituições

| Atual                            | Destino proposto / impacto                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| Next App Router                  | History API, tabela de rotas, links HTML; preservar back/forward, deep links e 404          |
| React/ReactDOM/JSX               | templates DOM seguros, módulos e lifecycle explícito; desmontar listeners, timers e sockets |
| @monaco-editor/react             | monaco-editor nativo lazy; configurar workers, tema, snippets, atalhos e dispose            |
| lucide-react                     | SVGs locais equivalentes, labels acessíveis; não adicionar biblioteca React                 |
| NEXT_PUBLIC_* / process.env      | import.meta.env.VITE_* apenas para valores públicos; atualizar exemplos após migração       |
| Supabase SDK                     | preservar sessão, callbacks de recuperação, bootstrap, consentimentos e logout              |
| socket.io-client                 | preservar namespace /match, auth.token, resync, sequência e fallback HTTP                   |
| contratos /api/v1                | manter Authorization, Idempotency-Key, envelope de erro e request ID                        |
| globals.css, fontes, public      | reutilizar tokens, assets e breakpoints sem redesign incidental                             |
| Pyodide, Wasmer, Lua, workers TS | portar módulos para JS sem mudar runtimes ou transformar validação local em judge           |

Dois endpoints dependem do servidor Next: /api/pyodide/:asset redireciona uma
allowlist ao CDN fixo; /api/lua/fengari-web.js faz proxy/cache do runtime Lua.
Vite dev sozinho não fornece esses endpoints em produção. Decidir entre assets
versionados auto-hospedados e pequeno serviço/proxy separado. Não adicionar rotas
à API NestJS sem aprovar essa responsabilidade. Preservar MIME, cache, COOP/COEP,
CORP/CORS e suporte Wasm/SharedArrayBuffer também na hospedagem final.

## Opções para aprovação

1. **Recomendada: migração incremental para app Vite paralelo**, com contrato de
   roteamento idêntico. Portar páginas públicas primeiro e depois auth, prática,
   fila/arena/resultado. Cutover somente após paridade. Custo: dois builds temporários;
   benefício: rollback simples e comparação real por rota.
2. **Vite multipágina**, HTML por entrada pública e shell JS para áreas autenticadas.
   Melhora HTML inicial/SEO, mas aumenta duplicação de layouts e decisões de build
   para perfis/rotas dinâmicas. Exige definir geração ou fallback do servidor.

Decisões pendentes: SPA versus multipágina/SEO, destino dos dois handlers de
runtime e estratégia de cutover/hospedagem. A preferência por JS não resolve essas
escolhas. Nenhuma rota foi migrada e nenhuma dependência de runtime foi removida.

## Etapas verificáveis depois da aprovação

1. Registrar ADR e criar app isolado Vite com HTML/CSS/JS, sem React/TS obrigatório.
2. Copiar tokens/fontes e portar landing/legal com navegação e acessibilidade.
3. Extrair cliente REST/config/auth em JS; testar callbacks de senha, sessão,
   consentimento, erro 401 e URL de retorno segura. Não alterar payloads.
4. Integrar Monaco nativo e runtimes; testar Run local, persistência de rascunho,
   dispose de workers e diferença explícita entre exemplos públicos e judge real.
5. Portar queue/arena/result com reconexão, resync e relógio autoritativo; validar
   dois clientes autenticados contra serviços descartáveis e gates corretos.
6. Portar escolas mantendo caráter demonstrativo e ausência de persistência.
7. Validar deep links/back/forward/404, teclado, mobile, reduced motion, headers e
   build de produção. Atualizar vercel.json (framework/output .next), documentação,
   variáveis e scripts somente no cutover aprovado. Railway/backend não requer rewrite.
8. Remover Next/React/wrappers/types apenas quando nenhuma rota depender deles;
   manter rollback e não apagar migrations, secrets ou histórico documental.

Gates: pnpm check; integrações PostgreSQL/Redis reais; E2E auth/prática/match;
comparação visual e comportamento responsivo; assets Monaco/Wasm em produção local.
