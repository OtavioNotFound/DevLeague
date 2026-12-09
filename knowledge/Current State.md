# Estado atual

## Verificado em 09/12/2026 — rodada 61

- Branch `feat/standard-practice`; implementação **`088d570571e170df81754f9127cbb1646bebec1c`**, enviada e implantada. Handoff posterior contém documentação/evidências, com app idêntica.
- Preview protegido **READY** e testado: https://dev-league-k4crlh1ja-otavio-moury-s-projects.vercel.app/ . SHA/metadados/artefato conferidos, health/readiness 200.
- Vite continua em `http://127.0.0.1:5173/`, worktree `~/.codes/NERDFUDIDO/devleague-standard`.
- Site público `/`, `/pratica`, `/ensino`; entrada única `/login` ou em rota pessoal sem sessão. Demonstração explícita pelo site/menu secundário.
- Reproduzido login repetido em nova aba por sessionStorage; corrigido com persistência por origem e migração da chave Auth. Mesma aba/refresh já funcionavam antes.
- **45 testes frontend, lint/build e navegador PASS.** Dois perfis reais, query/destino válido, dashboard legado, home/Prática/Education, refresh/nova aba sem flash, logout entre abas, falha de perfil/retry, rascunho/Monaco, cinco larguras. No Preview, zero erros inesperados de console/JavaScript.
- Exercício/rubrica/publicação/envio/feedback privado/publicado e permissões reexecutados contra Render/Supabase reais: PASS. Projeto completo reexecutado em demonstração.
- Sem alteração backend/schema/infraestrutura/dependência/main/tags. Checkout original em main mantém alterações históricas preservadas; configuração e credenciais continuam privadas.

## Limitações verificadas

Proteção Vercel é separada do login da aplicação. Storage Auth não cruza origens (localhost/127.0.0.1/deployments distintos). Render Free pode ter cold start. Sem judge/conclusão automática, fila offline durável ou merge automático. Education demo reinicia no refresh; home institucional mostra primeira turma autorizada. Não reexecutados Safari/Firefox, leitor de tela, expiração natural e projeto completo hospedado nesta rodada. Backend global não foi alterado nem retestado integralmente.

Fontes atuais: [61 — site/login/aceite](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md), [[Session Handoff]]. Históricos: [60 — maturidade](../docs/60_USABILITY_PRODUCT_MATURITY.md), [55 — aceite Standard](../docs/55_STANDARD_HOSTED_ACCEPTANCE.md), [58](../docs/58_UNIFIED_PRODUCT_PRESENTATION.md), [59 — roteiro](../docs/59_PRESENTATION_WALKTHROUGH.md). Próxima prioridade em [[Backlog]].
