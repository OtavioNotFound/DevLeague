# DevLeague — conhecimento do projeto

## Encerramento 70 — curso → Linux, 10/12/2026

**Visual aprovado e congelado para 11/12.** Reutilizar `~/.codes/NERDFUDIDO/devleague-standard`; recuperar `origin/feat/standard-practice` com preservação de alterações e commits locais. [Comandos seguros 47](../docs/47_CROSS_DEVICE_SETUP.md) e [handoff vigente 70](../docs/70_END_OF_DAY_LINUX_HANDOFF.md). Não redesenhar nem implementar features.

Activity Center, Biblioteca/Coleções, Arena/Comunidade e shell Standard aprovados preservados; landing e Education distintas com Auth compartilhado, sem mudança de código. Identidade: carvão #18181A, sidebar #101011, superfícies #242426, vermelho #B11226, Switzer/SVGs originais, sidebar 216px/header 64px. Código aprovado `d26f19e`; base documental `21eecd7`. **Nesta rodada:** 66/66 unitários, lint frontend, build e diff-check PASS; cache reutilizado. **Encerramento publicado e validado:** Preview protegido READY https://dev-league-mwf4ihw4j-otavio-moury-s-projects.vercel.app/home; commit implantado `b99e4b312d923e36458ce28daabf1d00efba86e3`, branch `feat/standard-practice`. O HEAD documental posterior só acrescenta testes/docs/evidências, mantendo o mesmo código da aplicação. Nesta rodada: 66 testes/lint/build/diff PASS; landing, Auth professor/aluno, Standard filtros/Monaco/save/refresh e texto original restaurado, Education/feedback existente/limite de acesso PASS; API health/readiness 200, PostgreSQL ready; Arena/Comunidade demos isoladas PASS, zero API; assets/worker/fontes 200 e proteção ativa. Relógio alinhado apenas no Playwright; Windows +3h continua limitação. Falhas desta rodada: nenhuma. Não executados: Linux doméstico, novas escritas Education, gates backend e correção do relógio nativo. [Handoff 70](../docs/70_END_OF_DAY_LINUX_HANDOFF.md), [retomada 47](../docs/47_CROSS_DEVICE_SETUP.md).

**Limites:** Arena é simulação sem partida/judge/rating; Comunidade usa identidades e textos só locais. Standard salva texto, sem executar/aprovar código. Education tem autorização e avaliação humana existentes; novas escritas Education não são parte desta regressão. Windows +3h; browser conectado exige hora correta, não transportar offset ao Linux. Prioridade: hora Linux correta, ensaio, acesso das contas sintéticas e fallback Vite demo; nenhuma feature/infra nova.

**Histórico anterior abaixo.**


**Estado vigente: visual aprovado, publicado e verificado; checkpoint e transição para ChatGPT em [68](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md), ensaio e exemplos isolados em [69](../docs/69_PRESENTATION_DEMO_DATA.md).** As referências anteriores a esperar aprovação são históricas. Não redesenhar.

**Publicado e verificado:** aplicação `d26f19e68af036713b9f7037803ae280c8c5410e` em `feat/standard-practice`; Preview protegido READY: https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home. Handoff documental posterior mantém o mesmo código. Sessão Standard/Education real e health/readiness/PostgreSQL PASS no Preview, com relógio correto somente no Playwright. Demo e assets/Monaco PASS; nenhuma alteração de infraestrutura ou proteção. Evidências completas no [68](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md).

Índice para Obsidian ou qualquer leitor Markdown. Leia este índice e carregue somente as notas necessárias.

Retomada Windows atual: [65 — recuperação no curso](../docs/65_COURSE_RECOVERY_2026_12_10.md).
Frontend em execução; relógio do Windows exige sincronização antes do login normal.

- [[Project]] — objetivo, público e datas.
- [[Rules]] — limites e regras de trabalho.
- [[Architecture]] — estrutura e contratos.
- [[Current State]] — evidências e estado verificável.
- [[Product Design]] — identidade e critérios de experiência.
- [[Decisions]] — decisões aceitas e propostas.
- [[Backlog]] — problemas priorizados e próximos passos.
- [[Session Handoff]] — continuidade da sessão.

As notas resumem e apontam às fontes; documentos em `docs/` continuam autoritativos. Use **Verificado**, **Limitação**, **Proposta** e **Não executado** para distinguir evidência de intenção. Não armazene credenciais, tokens, sessões, dados privados de alunos ou código de entregas.

Direção atual: Home [66](../docs/66_STANDARD_ACTIVITY_CENTER.md) **aprovada visualmente** e preservada. [67 — acabamento para apresentação](../docs/67_STANDARD_PRESENTATION_POLISH.md) unifica o shell Standard e redesenha Arena/Comunidade demonstrativas; **resultado final aguarda inspeção, sem push/deploy**. 66 testes frontend, lint/build, navegador em seis larguras PASS; sessão real condicionada ao relógio de teste. Checklist e capturas em 67. Biblioteca/Coleções [63](../docs/63_STANDARD_LIBRARY_COLLECTIONS.md) mantêm composição/funcionalidade; limites reais/demo de [64](../docs/64_STANDARD_PILLARS.md) preservados.
