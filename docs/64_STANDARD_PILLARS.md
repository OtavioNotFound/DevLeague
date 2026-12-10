# 64 — Standard: prática, competição e comunidade

Base conferida em 10/12/2026: branch `feat/standard-practice`, HEAD `0bd33fb`,
aplicação `1325118`, worktree limpo. Incremento frontend autorizado pelo usuário,
ADR-011 / RF-PRACTICE-003 / RF-EDITOR-001 / PI-ARENA-001 / PI-SEC-001 / PI-EDU-001.

## Inventário antes da implementação

| Capacidade | Classificação | Evidência e limite |
| --- | --- | --- |
| Login compartilhado, perfil próprio, Biblioteca, Coleções, rascunhos, Monaco/fallback | Funcional e verificado na rodada 63; revalidar nesta rodada | Documento 63; `GET /me`, catálogo e rascunhos; React/Vite |
| Education professor/aluno | Funcional e verificado na rodada 63; regressão obrigatória | Contratos e workspaces existentes, sem redesign |
| Matchmaking, ready check, snapshots, submit/forfeit e realtime | Implementados, indisponíveis no piloto hospedado | `AppModule` local registra os módulos; `hosting/PilotHttpModule` não os registra e não inicia Redis/worker/timers |
| Judge competitivo e ranked | Bloqueados | `assertHostedPilotEnvironment` exige `COMPETITIVE_EXECUTION_ENABLED=false`, `RANKED_MATCHMAKING_ENABLED=false`, `MATCHMAKING_ENABLED=false`, `MATCH_LIFECYCLE_ENABLED=false` |
| Catálogo competitivo | Bloqueado para o seed original | Migração 0012 marca problemas como `competitive_eligible=false` |
| Convite/sala privada por URL | Ausente como jornada de criação pública | Documento 18 ainda lista convites/lobby privado como bloqueador; não há endpoint de criação de sala nos controllers inspecionados |
| X1 local no frontend original | Demonstração apenas | `apps/web/components/demo-x1.tsx`: fases/fila/oponente/resultado simulados; depende do frontend Next separado |
| Identidade própria | Existente | `GET /me`: username/estado; não exige publicar e-mail nem estatísticas |
| Consulta de outros perfis | Ausente | `PublicProfile` original só suporta o próprio perfil |
| Perguntas, respostas, resposta útil, feed ou compartilhamento público | Ausentes | Sem controller/service/migração social no backend/persistence; não reutilizar entregas privadas como posts |

## Recorte aprovado aplicado

A apresentação de 11/12 prioriza estabilidade. Sem API social existente, implementar
agora a comunidade conectada exigiria migração, contrato, backend e deploy hospedado.
Esta rodada entrega uma **demonstração explícita separada**, sem migração ou mudança
remota de configuração. O fluxo social conectado permanece incompleto.

A Arena reutiliza o fluxo demonstrativo existente (preparação → arena → encerramento)
em React/JavaScript, no mesmo produto, sem depender de localhost:3000 no Preview.
Não executa código, busca pessoas, registra vitória nem altera rating. Não ligar gates.
Sem salas ativas, jogadores online, torneios ou placares fabricados.

Comunidade conectada apresenta disponibilidade e entrada deliberada na demonstração;
nenhum post fictício é listado nesse ambiente. Demonstração usa identidades fictícias
separadas por aba, dados locais identificados e interação perguntar → responder → útil.
As regras client-side demonstram ownership, não são autorização de servidor.
Publicação de rascunhos/entregas não existe; texto deve ser digitado explicitamente.

## Plano de apresentação e navegação

Tokens preservados: canvas #0a0a0a, superfície #161618, borda #333337,
texto #f1f1ef/secundário #b4b4bc, ação #b11226. Switzer local e logo original.

`/home`: cabeçalho compacto, ação Abrir Biblioteca, três acessos distintos em linhas
com símbolos/descrições próprios e status honesto; retomada curta quando há dados reais.
Não transformar Biblioteca em feed, hero de exercício ou grade de cursos.

Navegação: Início / Praticar / Arena / Comunidade; Biblioteca, Coleções e rascunhos
subordinados a Praticar. Perfil na conta. `/dashboard` mantém compatibilidade com a
Biblioteca; `/practice`, filtros, coleções e editor mantêm links existentes.
Education conserva navegação, conta e sessão compartilhadas.

## Verificação e entrega

O probe autenticado desta rodada confirmou `GET /me` **200**, com username e sem
partida ativa na conta de teste. `GET /matchmaking/entry`, snapshot com UUID de teste
e `/community/questions` retornaram **404** no piloto hospedado. Sem escrita de
partidas ou mudança de gates. [Probe sanitizado](assets/pillars/capability-probe.json).

| Verificação | Resultado |
| --- | --- |
| Frontend `pnpm --filter @devleague/web-vite test` | **56 PASS**, 0 FAIL, 0 SKIP; novas regras da demo, ownership, limites, persistência local e redirects |
| `pnpm exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm --filter @devleague/web-vite build` | **PASS**, aviso existente de chunks Monaco >500 kB |
| Backend: pilot-environment, matchmaking.service, matches.controller | **24 PASS**, três arquivos existentes; gates preservados |
| `standard-pillars-smoke.mjs` | **PASS**: navegação real/profile; demo em duas abas com identidades independentes, texto/código inertes, útil pela autora, persistência local, falhas de storage e reset, Arena/Monaco/fallback/encerramento; cinco larguras/teclado; zero chamadas a partidas/matchmaking/social |
| `library-browser-smoke.mjs` | **PASS real**: filtros combinados, coleções/contagens, refresh e cinco larguras |
| `library-states-smoke.mjs` | **PASS**, simulações HTTP identificadas: loading/erro/retry/vazios, filtros e troca mobile |
| `product-layout-smoke.mjs` | **PASS real**: Standard + Education professor/aluno em 1440/1024/768/390/320, Monaco e zero overflow/erros inesperados |
| `site-session-browser-smoke.mjs` com escrita sintética opt-in | **PASS real**: conta/sessão/refresh/nova aba/logout, Monaco/save/restauração do texto, pendência atravessando Arena/Comunidade/Perfil e cancelamento da entrada na demo; Education professor/aluno nas cinco larguras |

Comandos desta rodada (não herdar o aceite da rodada 63):

```bash
pnpm --filter @devleague/web-vite test
pnpm exec eslint apps/web-vite/src --max-warnings=0
pnpm --filter @devleague/web-vite build
pnpm --filter @devleague/api... build
pnpm --filter @devleague/api exec vitest run src/hosting/pilot-environment.test.ts src/matchmaking/matchmaking.service.test.ts src/matches/matches.controller.test.ts
node scripts/standard-pillars-smoke.mjs
node scripts/library-browser-smoke.mjs
node scripts/library-states-smoke.mjs
PRODUCT_REPORT_DIRECTORY=output/playwright/pillars/layouts node scripts/product-layout-smoke.mjs
RUN_SITE_DRAFT_WRITE=true SITE_REPORT_DIRECTORY=output/playwright/pillars/session node scripts/site-session-browser-smoke.mjs
```

Backend deps declaradas foram instaladas com `pnpm install --frozen-lockfile --filter
@devleague/api...` para executar a suíte existente; nenhuma dependência/lockfile nova.
Node local 26 gera aviso do requisito Node 24 do backend. Não iniciou API/judge/worker.

### Correções verificadas durante a rodada

- Rótulos de textarea passaram a IDs explícitos: o texto era preservado após cancelar
  a saída, mas o rótulo implícito mudava ao digitar e quebrava a consulta acessível.
- O editor da Arena recebeu sua grade de áreas explícitas: o textarea sobrepunha
  o botão Monaco por herdar áreas sem o template da prática. Click real passou após
  a correção, sem forçar interação ou alterar o editor de prática.
- Links antigos `/home?query=…`, `topic`, `difficulty` e `draft` agora direcionam a
  `/practice` com a query preservada, inclusive ao entrar por login. `/home` sem
  filtros abre a nova entrada; `/dashboard` mantém a Biblioteca como compatibilidade.
- A primeira tentativa da suíte backend não tinha Vitest instalado neste checkout;
  o install congelado das dependências existentes permitiu executar os 24 testes.

### Capturas inspecionadas

- [Início](assets/pillars/home-1440.png) e [Início mobile](assets/pillars/home-390.png).
- [Arena: disponibilidade](assets/pillars/arena-1440.png) e [demonstração com Monaco](assets/pillars/arena-demo-1440.png).
- [Comunidade: disponibilidade](assets/pillars/community-1440.png), [conversa demonstrativa](assets/pillars/community-demo-1440.png) e [mobile](assets/pillars/community-demo-390.png).
- [Perfil próprio](assets/pillars/profile-1440.png).

A conversa ilustrada foi digitada explicitamente pela UI em contexto isolado de
browser, com identidades fictícias. Não foi adicionada como seed ao produto nem
publicada no backend. O teste de segurança usa um segundo texto com marcação
maliciosa, mantida inerte; não é o conteúdo escolhido para a captura de apresentação.

Relatórios sanitizados: [verification.json](assets/pillars/verification.json).

## Roteiro curto de apresentação — 11/12

1. Entrar com a conta de desenvolvimento autorizada. **Real:** Início mostra os
   três pilares; Praticar abre a Biblioteca aprovada e Coleções com contagens reais.
2. Abrir desafio, usar Monaco, salvar e recarregar. **Real:** rascunho privado da
   conta; voltar ao Início retoma o desafio/linguagem. Salvar não significa concluir.
3. Abrir Arena. Explicar que partidas online estão indisponíveis neste piloto.
   Entrar deliberadamente na **demonstração**: simular confirmação, abrir o desafio
   e encerrar. Não há judge, rival online, resultado ou rating.
4. Abrir Comunidade. A área da conta não lista posts fictícios. Entrar na
   **demonstração local**, publicar pergunta como `ana_demo`; em outra aba da mesma
   origem/perfil do navegador, escolher `bruno_demo` e responder. Voltar à autora
   e marcar a resposta útil. Explicar que não são duas contas reais conversando.
5. Pela conta, acessar Meu perfil. **Real:** nome de usuário do `GET /me`; nenhum
   e-mail usado como nome público ou atividade privada transformada em portfólio.
6. Trocar para Education. **Real:** turma, trabalhos e feedback seguem separados
   da prática e da demonstração social, com a mesma autenticação.

## Bloqueadores e trabalho não executado

- **Comunidade conectada incompleta.** Não há endpoints ou persistência social.
  O próximo incremento mínimo precisaria adicionar recursos de perguntas/respostas,
  paginação, criação, resposta e seleção de útil, com validação/ownership no servidor,
  migração versionada, testes entre contas e autorização antes de aplicar no remoto.
  Nada disso foi apresentado como existente ou aplicado nesta rodada.
- **Arena online indisponível.** O módulo hospedado e seus gates continuam como
  estavam. Convites/salas privadas operacionais e judge não foram construídos.
- **Não executado:** conversa social entre contas reais/browsers distintos, testes
  de autorização social server-side ou migração social (não existem); Safari/Firefox,
  leitor de tela, expiração natural de sessão, novo projeto Education completo e
  carga/concorrência de backend. Não há garantia transacional entre abas na demo local.
- Sem serviços pagos, novos serviços, migração remota, configuração hospedada,
  mudanças de main/tags ou credenciais. Frontend mantido em `127.0.0.1:5173`.


## Publicação e continuidade entre computadores

- Aplicação: **`c1f960da321c9b567f0e5f1d0dfe85a00a9e231d`**, branch `feat/standard-practice`.
- Preview: **https://dev-league-5l5zs5kmd-otavio-moury-s-projects.vercel.app/home**.
- Deployment `dpl_CVt1Tej73gkB5mRjaKHTz2ogiv1i`, **READY**, origem Git e SHA conferidos, target Preview; build remoto em cerca de 23 segundos.
- JavaScript e CSS comparados por SHA-256 com o build local: **iguais**.
- Health/readiness **200**; sem autenticação Vercel, `/home` retorna **302**. Proteção mantida.
- A primeira execução hospedada de pilares e sessão falhou com `net::ERR_NETWORK_CHANGED`, após completar parte das jornadas. Relatórios originais preservados. É evidência de falha de rede/infraestrutura; não foi tratada como aprovação da suíte nem ocultada nas contagens.
- Conectividade/artefato/health/readiness foram reconferidos e a segunda execução foi concluída, sem alterar a aplicação nem relaxar assertions. **Pilares PASS** integral no Preview, cinco larguras, zero erros e zero chamadas competitivas/sociais.
- **Suíte hospedada de sessão: FAIL.** Todas as jornadas funcionais registradas terminaram, incluindo professor/aluno, público/Standard, perfil/novas áreas, Monaco, save/refresh, saída cancelada, restauração do texto sintético original e logout. O assert final de console falhou por um `net::ERR_NETWORK_CHANGED`; `errors` (pageerror) ficou vazio. O campo stage ainda diz `standard-draft` porque não é atualizado antes do assert final; não indica perda do rascunho.
- Falha de transporte/rede observada, sem erro JavaScript registrado. O log original não correlaciona o recurso exato que falhou. **Não afirmar aprovação integral da suíte hospedada de sessão nem console limpo nessa execução.** Não houve terceiro retry completo. A suíte local correspondente passou integralmente.
- Resultados originais e repetição preservados em [preview-verification.json](assets/pillars/preview-verification.json). Não foram enviados traces, sessões ou credenciais.
- Falhas de aplicação encontradas localmente (rótulos e sobreposição do botão Monaco) foram corrigidas e revalidadas antes do deploy; são distintas do erro de transporte hospedado.

[Instruções exatas de PowerShell, proteção Vercel e startup Windows](47_CROSS_DEVICE_SETUP.md).
Pasta de origem em casa: `/home/otavionotfound/.codes/NERDFUDIDO/devleague-standard`.
Pasta existente do curso: `C:\Users\Aluno 27\NERDFUDIDO\devleague`; seu estado é
**desconhecido**, portanto inspecionar e fazer fetch antes de qualquer atualização.
Com alterações/outra branch/divergência, usar clone separado; não sobrescrever.
O Preview é o acesso principal no curso e não depende de o computador de casa
continuar ligado. Nenhum desligamento foi configurado ou acionado.

O handoff posterior modifica documentação/teste de artefato, não a aplicação do SHA
acima. Distinguir HEAD remoto de commit implantado; a URL imutável acima é o alvo
conferido. Não copiar `.env`, credenciais de teste, sessão ou traces privados.
