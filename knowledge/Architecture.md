# Arquitetura

**Verificado:** `apps/web-vite` contém React 19, módulos JavaScript, Vite e Monaco com textarea acessível. `main.jsx` faz roteamento pela History API. `ApplicationShell` compartilha navegação/conta; `SessionProvider` compartilha sessão Supabase.

NestJS e PostgreSQL são a fronteira de autorização e persistência. O frontend chama os contratos HTTP existentes, sem acesso direto ao banco. Vercel serve a SPA e encaminha API ao Render de desenvolvimento. Não é necessário redeploy do backend para uma mudança somente de frontend.

Standard tem rascunhos por conta/versão/linguagem com revisão otimista. Education usa vínculos institucionais, matrícula, atividades versionadas, entrega e feedback manual. Código não é executado nestes fluxos.

Fontes: [52 — drafts](../docs/52_STANDARD_SYNCHRONIZED_DRAFTS.md), [33 — Education HTTP](../docs/33_PI_EDUCATION_HTTP.md), [58 — shell](../docs/58_UNIFIED_PRODUCT_PRESENTATION.md).

Veja [[Rules]] e [[Current State]].

## Site e sessão — rodada 61

Site público (`/`, `/pratica`, `/ensino`) usa PublicSite, separado do ApplicationShell pessoal. Entrada única em `/login` e nas rotas pessoais sem sessão; destino restrito a rotas internas conhecidas, com query preservada. Não redirecionar enquanto Auth carrega. Supabase continua singleton/provider na raiz; Auth agora persiste em localStorage da mesma origem, migrando somente a chave antiga por aba. Logout sincroniza abas. Falha de perfil oferece retry, sem apagar sessão.

Mapa e evidências: [61 — site e login](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md). Proteção Vercel e login DevLeague são barreiras distintas; domínios de Preview diferentes não compartilham armazenamento Auth.

## Apresentação por produto — rodada 62

`/home` e `/dashboard` são o hub Standard. Main mantém a mesma instância Standard entre hub/catálogo/editor, reutilizando ConnectedBody/createPracticeWorkspace para conservar texto pendente. O antigo hub misto foi retirado; não há consulta Education na home Standard. ApplicationShell compartilha conta/marca/switcher, mas menus e superfícies são específicos por produto. TeacherClassroomHome e StudentClassroomHome reutilizam dados/ações existentes. Inbox é da atividade selecionada, sem endpoint agregado novo; loading/erro/ready vinculados ao ID da atividade. [62](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md) substitui a composição das rodadas anteriores.
