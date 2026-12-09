# Estado atual

## Base verificada ao iniciar esta rodada

- Branch `feat/standard-practice`, commit `9306cda4d5fccbea3884640462edd5bc6f9eb5f6`.
- Worktree permanente `~/.codes/NERDFUDIDO/devleague-standard`; checkout original em main contém alterações anteriores preservadas.
- Frontend local em `http://127.0.0.1:5173/home`.
- Recuperação em casa reexecutou 36 testes frontend, build/lint, smoke unificado e 10 sequências Monaco: PASS.
- Inspeção real somente de leitura: professor/aluno, vínculo e retomada de turma; Render saúde/readiness e Supabase Auth responderam 200. Esses checks não representam nova execução completa de entrega/feedback.

## Limitações

Sem execução de código, conclusão automática, fila offline durável ou merge de conflitos. Demonstração Education reinicia no refresh. Home institucional limita-se à primeira turma autorizada. Safari e leitor de tela não foram verificados.

Fontes: [55 — aceite](../docs/55_STANDARD_HOSTED_ACCEPTANCE.md), [58](../docs/58_UNIFIED_PRODUCT_PRESENTATION.md), [59](../docs/59_PRESENTATION_WALKTHROUGH.md).

## Rodada de maturidade verificada

41 testes frontend, lint, build e smokes de demonstração PASS. Autoria/envio/feedback de exercício com os dois perfis reais e persistência Render/Supabase PASS; projeto completo reexecutado em demonstração. Cinco larguras: 1440, 1024, 768, 390, 320. Sem erros JavaScript observados. Aviso de chunks Monaco permanece. Detalhes, distinção de simulação e antes/depois no [documento 60](../docs/60_USABILITY_PRODUCT_MATURITY.md).

Implementação publicada em `6eed682`, Preview protegido `dev-league-4c6hj0cbs-otavio-moury-s-projects.vercel.app`: READY, metadados/artifact e smoke com contas reais conferidos; saúde/readiness 200, console limpo. Handoff posterior não altera a aplicação. Publicação e continuidade em [[Session Handoff]]. Veja [[Backlog]].

## Rodada 61 — site e login

Base recuperada: `53e38bd`, worktree limpo e remoto conferido. Landing existia em `/`; dificuldade de descoberta/navegação foi confirmada. Reproduzido login repetido em nova aba, causado por sessionStorage; mesma aba e refresh já funcionavam. Implementada persistência por origem, entrada única e site público independente da API. 45 testes frontend e lint/build PASS; regressões Education e Monaco executadas. Ver [61](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md) para o fechamento da validação real e publicação. Local: `http://127.0.0.1:5173/`.
