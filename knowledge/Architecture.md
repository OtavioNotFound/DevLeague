# Arquitetura

**Verificado:** `apps/web-vite` contém React 19, módulos JavaScript, Vite e Monaco com textarea acessível. `main.jsx` faz roteamento pela History API. `ApplicationShell` compartilha navegação/conta; `SessionProvider` compartilha sessão Supabase.

NestJS e PostgreSQL são a fronteira de autorização e persistência. O frontend chama os contratos HTTP existentes, sem acesso direto ao banco. Vercel serve a SPA e encaminha API ao Render de desenvolvimento. Não é necessário redeploy do backend para uma mudança somente de frontend.

Standard tem rascunhos por conta/versão/linguagem com revisão otimista. Education usa vínculos institucionais, matrícula, atividades versionadas, entrega e feedback manual. Código não é executado nestes fluxos.

Fontes: [52 — drafts](../docs/52_STANDARD_SYNCHRONIZED_DRAFTS.md), [33 — Education HTTP](../docs/33_PI_EDUCATION_HTTP.md), [58 — shell](../docs/58_UNIFIED_PRODUCT_PRESENTATION.md).

Veja [[Rules]] e [[Current State]].
