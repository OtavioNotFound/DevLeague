# Estado atual

## Rodada 62 — experiências próprias, 09/12/2026

- Branch `feat/standard-practice`, base remota conferida `8f1e246`. Implementação enviada/implantada **`202bc56e35a95a1562f7b8ef9e97e015bb1be50f`**. Handoff posterior não altera a aplicação.
- Decisão explícita: Standard e Education têm composição/navegação próprias, com marca/conta/sessão compartilhadas. Não restaurar dashboard misto. [Documento 62](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md).
- `/home` e `/dashboard`: hub Standard com retomada real, trabalho recente e tiles por tema. `/practice` e editor usam o mesmo workspace da conta, conservando texto pendente durante a navegação interna. Zero requests Education no hub verificado.
- `/education`: contexto institucional compacto, painel do professor com atividades/inbox **por atividade selecionada**; painel do aluno com trabalho e feedback. Loading/erro/vazio não são contagens inventadas. Dados, nomes e ações existentes preservados.
- 45 unitários, lint/build PASS. Contas reais: sessão/switcher/refresh/nova aba/logout, filtros, Monaco/save/retomada sem salvar, exercício/rubrica/envio/feedback/permissões e erro/retry PASS. Cinco larguras reais 1440/1024/768/390/320 sem overflow e sem erros inesperados de console. Projeto completo reexecutado em demonstração.
- Preview protegido **READY** e validado: https://dev-league-33lcntaf1-otavio-moury-s-projects.vercel.app/home . SHA/artefato conferidos; os três smokes de sessão/layout/estados passaram com contas reais; health/readiness 200 e proteção sem acesso Vercel retorna 302.
- Vite continua em `http://127.0.0.1:5173/`, worktree `~/.codes/NERDFUDIDO/devleague-standard`. Sem alteração de backend/schema/infraestrutura/dependência/main/tags; checkout original em main mantém alterações históricas.

## Limites

Inbox por atividade, sem agregado institucional. Render Free pode ter cold start. Proteção Vercel é separada do login DevLeague e Auth não cruza origens. Sem judge/XP/streaks/ranking/conclusão automática, fila offline durável ou merge automático. Education demo reinicia no refresh. Safari/Firefox, leitor de tela, expiração natural, novo projeto hospedado completo e aceite integral de concorrência não reexecutados nesta rodada.

Fontes atuais: [62](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md), [[Decisions]], [[Product Design]], [[Session Handoff]]. Histórico de site/login [61](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md); aceite [55](../docs/55_STANDARD_HOSTED_ACCEPTANCE.md). Próxima prioridade em [[Backlog]].
