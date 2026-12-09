# Handoff da sessão

Rodada 61 em 09/12/2026, base `53e38bd`, branch `feat/standard-practice`, worktree `~/.codes/NERDFUDIDO/devleague-standard`. Site público e login único implementados. Relatório e rotas: [61](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md); aceite anterior: [60](../docs/60_USABILITY_PRODUCT_MATURITY.md).

**Verificado:** landing existia, mas priorizava áreas privadas/secundárias. Nova aba pedia login por sessionStorage; mesma aba e refresh funcionavam. Auth agora persiste por origem e migra só a chave anterior. Sessão/provider únicos preservados; login valida destino e mantém query. Logout entre abas e recuperação de serviço passaram com dois perfis reais.

45 unitários, lint/build, regressões de navegador e fluxo real de exercício/rubrica/envio/feedback/permissões PASS. Projeto completo reexecutado em demonstração. Cinco larguras e console sem erros inesperados. Sem schema, backend, dependências ou infraestrutura alterados. Main/tags/trabalho antigo do checkout original preservados. Capturas e relatórios em `docs/assets/site/`.

Implementação enviada e implantada: **`088d570571e170df81754f9127cbb1646bebec1c`**. Preview **READY**: https://dev-league-k4crlh1ja-otavio-moury-s-projects.vercel.app/ . Artefato igual ao build local, health/readiness 200 e aceitação real completa do site/sessão com professor/aluno PASS no Preview. Acesso Vercel sem autorização retorna 302, separado do login DevLeague. Commit posterior deste handoff não altera a aplicação; usar `git log -2 --oneline` para distinguir os dois. Vite continua em `http://127.0.0.1:5173/`. Controles de ambiente foram removidos da rotina; demonstração entra pelo site ou menu de conta. Nome real de turma/instituição nunca foi alterado.

Em outro computador, inspecionar Git antes de atualizar, preservar mudanças, buscar `origin/feat/standard-practice` e instalar só dependências ausentes. Node local 26.13.0/pnpm 11.16.0; API declara Node24.x. Configuração `.env.local` e contas privadas não estão no Git e devem ser recriadas por mecanismo privado autorizado. Não copiar tokens/senhas para notas. Sair ao terminar em computador compartilhado.

Próxima prioridade: ensaio em 11/12 com pessoa nova, aquecer Render Free e conferir proteção Vercel antes de projetar. Não iniciar novas funcionalidades automaticamente. Não reexecutados Safari/leitor de tela, expiração natural e projeto completo hospedado nesta rodada.
