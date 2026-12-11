# Estado atual

## Encerramento 70 — curso → Linux, 10/12/2026

**Visual aprovado e congelado para 11/12.** Reutilizar `~/.codes/NERDFUDIDO/devleague-standard`; recuperar `origin/feat/standard-practice` com preservação de alterações e commits locais. [Comandos seguros 47](../docs/47_CROSS_DEVICE_SETUP.md) e [handoff vigente 70](../docs/70_END_OF_DAY_LINUX_HANDOFF.md). Não redesenhar nem implementar features.

Activity Center, Biblioteca/Coleções, Arena/Comunidade e shell Standard aprovados preservados; landing e Education distintas com Auth compartilhado, sem mudança de código. Identidade: carvão #18181A, sidebar #101011, superfícies #242426, vermelho #B11226, Switzer/SVGs originais, sidebar 216px/header 64px. Código aprovado `d26f19e`; base documental `21eecd7`. **Nesta rodada:** 66/66 unitários, lint frontend, build e diff-check PASS; cache reutilizado. **Encerramento publicado e validado:** Preview protegido READY https://dev-league-mwf4ihw4j-otavio-moury-s-projects.vercel.app/home; commit implantado `b99e4b312d923e36458ce28daabf1d00efba86e3`, branch `feat/standard-practice`. O HEAD documental posterior só acrescenta testes/docs/evidências, mantendo o mesmo código da aplicação. Nesta rodada: 66 testes/lint/build/diff PASS; landing, Auth professor/aluno, Standard filtros/Monaco/save/refresh e texto original restaurado, Education/feedback existente/limite de acesso PASS; API health/readiness 200, PostgreSQL ready; Arena/Comunidade demos isoladas PASS, zero API; assets/worker/fontes 200 e proteção ativa. Relógio alinhado apenas no Playwright; Windows +3h continua limitação. Falhas desta rodada: nenhuma. Não executados: Linux doméstico, novas escritas Education, gates backend e correção do relógio nativo. [Handoff 70](../docs/70_END_OF_DAY_LINUX_HANDOFF.md), [retomada 47](../docs/47_CROSS_DEVICE_SETUP.md).

**Limites:** Arena é simulação sem partida/judge/rating; Comunidade usa identidades e textos só locais. Standard salva texto, sem executar/aprovar código. Education tem autorização e avaliação humana existentes; novas escritas Education não são parte desta regressão. Windows +3h; browser conectado exige hora correta, não transportar offset ao Linux. Prioridade: hora Linux correta, ensaio, acesso das contas sintéticas e fallback Vite demo; nenhuma feature/infra nova.

**Histórico anterior abaixo.**


## Checkpoint 68 — publicado e verificado, 10/12/2026

Visual Standard 66/67 aprovado pelo usuário e publicado na branch `feat/standard-practice`, mantendo Education e infraestrutura existentes. [Handoff autoritativo 68](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md) e [roteiro/dados sintéticos 69](../docs/69_PRESENTATION_DEMO_DATA.md) substituem os pedidos históricos abaixo de aguardar inspeção. Não redesenhar.

**Verificado nesta rodada:** 66 testes unitários, lint frontend, build e diff-check PASS; sessão professor/aluno real, Standard com Monaco/save/refresh e restauração do texto original, Education com feedback existente e autorização PASS com hora alinhada apenas no Playwright. Demo isolada de discussão PASS sem conta nem API. Capturas antes/depois, referências visuais originais e SVGs incluídos no Git. Relógio Windows +3h permanece limitação; falhas iniciais e condições estão documentadas. **Publicado e verificado:** aplicação `d26f19e68af036713b9f7037803ae280c8c5410e` em `feat/standard-practice`; Preview protegido READY: https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home. Handoff documental posterior mantém o mesmo código. Sessão Standard/Education real e health/readiness/PostgreSQL PASS no Preview, com relógio correto somente no Playwright. Demo e assets/Monaco PASS; nenhuma alteração de infraestrutura ou proteção. Evidências completas no [68](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md).

**Histórico abaixo — não representa pendência de aprovação atual.**


## Rodada 67 — acabamento local para 11/12

Home 66 aprovada pelo usuário e preservada. Shell compartilhado em todo Standard,
Arena versus/Monaco/encerramento e Comunidade por discussões implementados localmente.
Branch `feat/standard-practice`, HEAD `20a2847`; Vite permanece em
http://127.0.0.1:5173/home?mode=preview. **Sem commit/push/deploy; aguarda inspeção final.**
66 frontend/lint/build/diff PASS, navegador real/demo em seis larguras PASS,
Home/Education desktop com PNGs idênticos; sessão aluno/professor PASS com relógio
ajustado somente no Playwright. Windows continua adiantado; login comum exige sync.
Sem escrita remota nesta validação, dependências/configuração privada/backend/gates
preservados. Checklist, capturas, evidências e limites em [67](../docs/67_STANDARD_PRESENTATION_POLISH.md).
Registros anteriores abaixo são históricos.

## Rodada 66 — Home local aguardando aprovação visual

Central de atividades implementada conforme pacote visual fornecido, sem publicar.
`/home?mode=preview` em http://127.0.0.1:5173/; HEAD continua `20a2847`, mudanças locais.
Biblioteca, Coleções e Education preservados com comparação PNG idêntica.
63 unitários frontend/lint/build PASS, Home real/demo em seis larguras e sessão
local completa PASS. Capturas, relatórios e condição de relógio dos testes conectados
em [66](../docs/66_STANDARD_ACTIVITY_CENTER.md). O Preview continua na UI antiga `c1f960d`.
Não fazer push/deploy antes de aprovação do usuário; não reabrir redesign de outras áreas.

## Recuperação no curso — 10/12/2026

**Verificado:** checkout Windows `C:\Users\Aluno 27\NERDFUDIDO\devleague`, branch
`feat/standard-practice`, HEAD `20a2847f57557189feace91df6903489f9e026b2`, atualizado
por fetch/fast-forward a partir de `9306cda`. Vite permanece em
http://127.0.0.1:5173/home?mode=preview com Node 24.24.0 e pnpm 11.16.0.
Sem redesign; configuração privada, main, tags, backend, gates e infraestrutura preservados.

**Validação atual:** 56 testes frontend, lint/build e build backend PASS.
Gates no Windows: **23 PASS / 1 FAIL**, expectativa POSIX de caminho de certificado.
Demonstração independente PASS nas cinco larguras. Biblioteca/Coleções e sessão
conectada local/Preview PASS **com relógio corrigido somente no navegador Playwright**,
incluindo professor/aluno, Monaco, rascunho restaurado, sessão/switcher/abas/logout.
O Preview continua READY na aplicação `c1f960d`, assets iguais e health/readiness 200.

**Bloqueio do computador:** hora Windows cerca de três horas adiantada; W32Time não
sincronizado. `w32tm /resync` retornou acesso negado; requer administrador.
Execuções com hora nativa falharam por 429/renovações Auth e continuam FAIL.
A segunda tentativa hospedada controlada passou sem `ERR_NETWORK_CHANGED`;
o FAIL histórico permanece registrado. Demonstração pronta; conectado no navegador
comum depende de corrigir o relógio. Sem novas funcionalidades até inspeção do usuário.

[Comandos, condições e evidências da recuperação](../docs/65_COURSE_RECOVERY_2026_12_10.md).
Os resultados das rodadas abaixo são históricos.

## Rodada 64 — 10/12/2026

Base verificada `0bd33fb`/aplicação `1325118`, worktree limpo na entrada. Início compacto, navegação dos três pilares e perfil próprio implementados; prática 63 preservada. Arena online não existe no PilotHttpModule; gates intactos. Comunidade conectada ausente; demo local separada permite perguntar/responder/útil com identidades fictícias por aba. 56 testes frontend e 24 testes existentes de gates PASS; lint/build PASS. Smokes de pilares, Biblioteca, estados e layouts PASS; regressão de sessão/Monaco/Education e travessia das novas áreas com código pendente PASS. [Fonte atual](../docs/64_STANDARD_PILLARS.md). Histórico abaixo.

**Publicação 64:** aplicação `c1f960da321c9b567f0e5f1d0dfe85a00a9e231d`, Preview READY em https://dev-league-5l5zs5kmd-otavio-moury-s-projects.vercel.app/home . Artefatos iguais ao build, proteção 302, health/readiness 200. Pilares hospedados PASS após um retry limitado. Sessão hospedada concluiu jornadas/restauração mas permanece **FAIL** no assert final de console (`ERR_NETWORK_CHANGED`); não houve pageerror. Suítes locais PASS. [Relatório preservado](../docs/assets/pillars/preview-verification.json), [retomada Windows](../docs/47_CROSS_DEVICE_SETUP.md). Handoff posterior não altera a aplicação.

## Rodada 63 — 10/12/2026

**Verificado:** base `c2bc38a`, branch `feat/standard-practice`. Biblioteca compacta/Coleções implementadas em React/Vite; aliases, contratos e workspace de rascunhos mantidos. 49 testes PASS, lint/build PASS. Após atualização de permissões, quatro smokes de navegador passaram: cinco larguras, sessão real, filtros/links/contagens, Monaco/persistência/saída e regressão Education professor/aluno. Estados vazios/loading/erro foram testados com simulações HTTP identificadas. Referências WebP de Downloads e capturas reais inspecionadas; filtros mobile e CSS compartilhado corrigidos. Vite em `http://127.0.0.1:5173/`. [Documento 63](../docs/63_STANDARD_LIBRARY_COLLECTIONS.md). O estado abaixo é histórico da implementação anterior.

**Preview atual:** [Biblioteca protegida](https://dev-league-mhs3kss7w-otavio-moury-s-projects.vercel.app/practice), aplicação `1325118`, READY e artefato conferido. Ver aceite no documento 63.

## Rodada 62 — experiências próprias, 09/12/2026

- Branch `feat/standard-practice`, base remota conferida `8f1e246`. Implementação enviada/implantada **`202bc56e35a95a1562f7b8ef9e97e015bb1be50f`**. Handoff posterior não altera a aplicação.
- Decisão explícita: Standard e Education têm composição/navegação próprias, com marca/conta/sessão compartilhadas. Não restaurar dashboard misto. [Documento 62](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md).
- `/home` e `/dashboard`: hub Standard com retomada real, trabalho recente e tiles por tema. `/practice` e editor usam o mesmo workspace da conta, conservando texto pendente durante a navegação interna. Zero requests Education no hub verificado.
- `/education`: contexto institucional compacto, painel do professor com atividades/inbox **por atividade selecionada**; painel do aluno com trabalho e feedback. Loading/erro/vazio não são contagens inventadas. Dados, nomes e ações existentes preservados.
- 45 unitários, lint/build PASS. Contas reais: sessão/switcher/refresh/nova aba/logout, filtros, Monaco/save/retomada sem salvar, exercício/rubrica/envio/feedback/permissões e erro/retry PASS. Cinco larguras reais 1440/1024/768/390/320 sem overflow e sem erros inesperados de console. Projeto completo reexecutado em demonstração.
- Preview protegido **READY** e validado: https://dev-league-33lcntaf1-otavio-moury-s-projects.vercel.app/home . SHA/artefato conferidos; os três smokes de sessão/layout/estados passaram com contas reais; health/readiness 200 e proteção sem acesso Vercel retorna 302.
- Vite estava em `http://127.0.0.1:5173/` na rodada 62, worktree `~/.codes/NERDFUDIDO/devleague-standard`. Sem alteração de backend/schema/infraestrutura/dependência/main/tags; checkout original em main mantém alterações históricas.

## Limites

Inbox por atividade, sem agregado institucional. Render Free pode ter cold start. Proteção Vercel é separada do login DevLeague e Auth não cruza origens. Sem judge/XP/streaks/ranking/conclusão automática, fila offline durável ou merge automático. Education demo reinicia no refresh. Safari/Firefox, leitor de tela, expiração natural, novo projeto hospedado completo e aceite integral de concorrência não reexecutados nesta rodada.

Fontes atuais: [63](../docs/63_STANDARD_LIBRARY_COLLECTIONS.md) e histórico [62](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md), [[Decisions]], [[Product Design]], [[Session Handoff]]. Histórico de site/login [61](../docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md); aceite [55](../docs/55_STANDARD_HOSTED_ACCEPTANCE.md). Próxima prioridade em [[Backlog]].
