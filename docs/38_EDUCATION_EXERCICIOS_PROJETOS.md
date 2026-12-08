# 38 — Education: exercícios, projetos e rubricas — 08/12/2026

## Escopo e continuidade

A solicitação atual torna Education a prioridade exclusiva do PI até 18/12/2026.
Talent, Platform API, Arena e a landing aprovada são preservados. O brief futuro
não autoriza operação institucional real: este incremento continua no piloto local
18+, com contas adultas sintéticas, PostgreSQL descartável e revisão humana.

Inspecionados README, AGENTS, documentos 17/30/31/32/33/37, brief Education,
contratos HTTP, migration 0014, stores, controller, autenticação, Monaco, testes e
checkpoints. O fluxo anterior já tinha turma, matrícula, versões, publicação,
submissão única, feedback privado/publicado e autorização por recurso.

Worktree cumulativo: `bridge/task-5`, em
`/home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge/state/worktrees/task-5`.
Base Git `e0a3819d8a3272aae2eb0420096d372949b2f41e`; progresso não commitado.
Coordenador parado, nenhum worker ativo antes das alterações. Checkout original
preservado. Não houve commit, push, merge, deploy ou nova sessão de oito horas.
Backups incrementais: bridge `state/upgrades/education-*`.
Checkpoint final: `state/checkpoints/education-types-2026-12-08/final`.

Requisitos deste incremento: PI-EDU-001 e PI-SEC-001 preservados; PI-EDU-002
(tipos e autoria), PI-EDU-003 (exercício e rascunho), PI-EDU-004 (projeto e marcos),
PI-EDU-005 (rubrica manual e publicação). Estes IDs descrevem o recorte novo.

## Incrementos implementados

A — Configuração por versão, com `coding_exercise` e `software_project`.
Atividades anteriores recebem configuração de exercício. Criação e edição mantêm
o ciclo existente; editar publicação abre nova versão em rascunho. Configuração
omitida em edição de cliente antigo preserva a configuração anterior.

B — Autor define descrição, enunciado/instruções, prazo, linguagem, código inicial,
exemplos públicos, comportamento esperado e critérios. Aluno tem editor existente
Monaco opcional/textarea, indicação de linguagem, salvamento explícito de rascunho
no servidor, entrega, feedback e progresso. Não há execução nem autograding.
Falha HTTP conserva o texto da tela; recarga recupera somente o rascunho salvo.

C — Projetos têm requisitos, tecnologias recomendadas, entregáveis e marcos com
nome, descrição e prazo opcional. Para publicar projeto, requisitos, entregáveis
e ao menos um critério são obrigatórios. Aluno trabalha externamente, registra
repositório, branch/commit, notas e entregáveis; marcos são declarados pelo aluno,
com referências em texto e persistência explícita. Professor consulta esse progresso
na própria turma. Não há afirmação de verificação dos marcos pelo professor.

D — Rubricas pertencem à versão da atividade e podem ser reutilizadas de outras
atividades da mesma turma. Critérios têm nome único, descrição e máximo positivo,
até 1000 pontos cada, no máximo 20 critérios. Avaliação usa a versão efetivamente
entregue, inclusive quando há rascunho mais recente. Cada pontuação deve estar
entre zero e o máximo, com até duas casas decimais. O servidor soma centésimos
inteiros: 0,10 + 0,20 = 0,30. Não arredonda entradas com precisão excedente: recusa.
Nota final é soma dos pontos, sem conversão para rating ou nota de contratação.
Feedback/notas ficam privados até publicação; resultado publicado não é editável.

E — Navegação contextual a turmas, atividades, exercícios, projetos/entregas e
feedback usa vínculos retornados pelo servidor. Biblioteca é a lista de exercícios
da turma autorizada, sem catálogo global. Prévia sintética continua isolada e não
recebe estas capacidades persistentes. Switzer, tokens neutros/vermelho, SVG,
botões e landing permanecem os aprovados. Sem dependências novas.

## Banco e contrato HTTP

Migration **0016_education_assignment_types.sql**, aditiva:

- `education_assignment_version.configuration jsonb not null`, com default de
  exercício legado e check do tipo; preserva trigger de imutabilidade publicado.
- `education_feedback.assessment jsonb`, resultado calculado pelo servidor.
- `education_student_draft`, PK composta por tenant/turma/atividade/versão/aluno,
  FKs para versão e matrícula, corpo, marcos e updated_at. Sem acesso público.

Autorização continua no store transacional; frontend não acessa banco diretamente.
Papéis são vínculos persistidos, não user_metadata ou seletor de demonstração.
Nenhuma permissão anon/authenticated foi concedida ao schema privado.
A configuração completa é validada pelo servidor em cada escrita. Até 20 marcos,
textos limitados, datas ISO UTC canônicas e configuração total limitada.
Prazo final é conferido no servidor ao submeter; atraso recebe 409. É possível
salvar progresso/rascunho após o prazo, sem aceitar nova entrega final.

Na base A descrita no documento 33:

- POST de atividade e PUT de draft aceitam `configuration` opcional junto aos
  campos anteriores. Respostas de versão/progresso incluem essa configuração.
- `PUT A/student-draft`: `{version, body, milestones:[{completed, reference}]}`.
  Só o aluno da sessão matriculado, em uma versão publicada. Lista de marcos deve
  corresponder à configuração. GET A inclui `draft` próprio, ou null.
- Entrega de exercício mantém `{version, body}` com código como texto.
- Entrega de projeto usa o mesmo envelope; `body` é JSON serializado com
  `{repositoryUrl, reference, notes, deliverables}`. Servidor valida a estrutura.
- URLs aceitas: HTTPS em github.com, gitlab.com ou bitbucket.org, dois segmentos
  owner/repo, sem credenciais, porta explícita, query ou fragmento. Grupos GitLab
  aninhados não estão incluídos neste formato inicial. Referências não executam
  comandos. Links externos usam noopener/noreferrer e checagem adicional no cliente.
- PUT de feedback aceita `scores` quando existe rubrica:
  `[{awardedPoints:4.25,feedback:"Comentário"}, ...]`, na ordem dos critérios.
  O cliente não fornece totais. GET de revisões inclui configuração da versão
  entregue; feedback publicado inclui `assessment` com critérios e totais.
- Leitura de turma do professor inclui `projectProgress` de sua turma.

Propriedade, disponibilidade e commit de repositório **não são verificados**.
Nenhuma URL submetida é acessada pelo servidor. Não há clone, OAuth, execução,
inspeção automática ou deploy. As strings são dados, não comandos.

Rollback: manter backups/checkpoints e snapshot do banco descartável. Não executar
DROP automaticamente nem apagar entregas. Não baixar o backend para uma versão
que desconhece projetos enquanto houver projetos ativos: validadores novos são
parte do contrato de segurança. Uma reversão exige avaliação local dos dados.

## Verificação real

- Builds de persistência/API/Vite: PASS; aviso de chunk grande do Monaco preservado.
- `pnpm check`: PASS (build, typecheck, lint e testes gerais). Serviços não
  configurados nessa execução geral: 26 SKIP; não são declarados PASS.
- Bridge: 60 PASS, zero SKIP após o alias de teste Education.
- API: 50 PASS; Vite: 12 PASS; regras novas de configuração/URLs/rubricas: 4 PASS.
- PostgreSQL Education + regras + migration estática: **12 PASS, zero SKIP** com
  TEST_DATABASE_URL descartável. Concorrência de entrega única, tenant, matrícula,
  versões imutáveis e feedback privado/publicado preservados.
- Instalação limpa e upgrade exatamente da 0015 em bancos novos: PASS. Reaplicação
  via migrador não reaplica SQL; checksums conferidos. Usuário e atividade publicada
  anteriores preservados, tipo legado preenchido, edição publicada ainda recusada.
- Regressão HTTP original: **56 checks PASS** com PostgreSQL/JWT local real.
- Regressão original Chromium: PASS, Education/Talent/portal, reload, privado versus
  publicado, HTTP 503/recuperação, Monaco/fallback e zero pageerrors.
- Smoke novo: **22 checks HTTP PASS** e jornada Chromium de autoria de projeto,
  marcos/rascunho após reload, referência segura, pontuação inválida recusada,
  feedback privado, nota publicada/recarregada, edição de nova versão sem alterar
  resultado anterior. Professor e aluno em 320/768/1440 sem overflow; zero pageerrors.
- Comparação visual legado/Vite: 15 páginas PASS, tokens/SVG/fontes, teclado,
  foco, diálogo/Escape, reduced motion e contraste textual. Capturas inspecionadas.

Capturas: `output/playwright/education-types/`; JSON de evidência no mesmo diretório.
O smoke visual compartilhado também conserva evidências em
`output/playwright/visual-identity/`.

Durante a implementação houve erros de compilação/sintaxe/lint, nome acessível de
select e expectativas antigas de respostas exatas. Corrigidos e repetidos os testes;
as expectativas PostgreSQL continuam estritas, incluindo os campos novos.
Uma chamada de build na pasta do bridge alcançou worktrees antigos sem ferramentas
instaladas e falhou. Não foi contada como PASS; builds finais foram executados
explicitamente no task-5. Não houve alteração de código nesses worktrees antigos.

Não executados: Supabase hospedado, leitores de tela, Safari/Firefox, execução de
código e verificação externa de repositórios. Estes dois últimos não são capacidades
oferecidas neste incremento. Não foi realizada auditoria WCAG completa.

## Arquivos alterados

- apps/api/src/education/education.controller.ts
- apps/api/src/education/education.test.ts
- apps/web-vite/src/education-api.js
- apps/web-vite/src/education-assignment.jsx (novo)
- apps/web-vite/src/education-connected.jsx
- apps/web-vite/src/styles.css (apenas extensão Education)
- packages/persistence/src/education/assignment-config.ts (novo)
- packages/persistence/src/education/assignment-config.test.ts (novo)
- packages/persistence/src/education/education-store.ts
- packages/persistence/src/education/education-store.integration.test.ts
- packages/persistence/src/migrations/0016_education_assignment_types.sql (novo)
- scripts/pi-education-types-smoke.mjs (novo)
- scripts/pi-education-migrations.mjs (novo)
- docs/30_PI_MVP_SCOPE.md e docs/33_PI_EDUCATION_HTTP.md (notas de atualização)
- docs/38_EDUCATION_EXERCICIOS_PROJETOS.md (este relatório)

No bridge, apenas alias `pi:test:education` em package.json e mapa do launcher
src/pi-local-cli.mjs; reutiliza configuração privada/ambiente descartável existente.
Não cria agendador ou sessão. Estado local registra checkpoint e evidências.

## Preview e testes

Node >=24 e pnpm 11.16.0. Na instalação local já preparada:

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge
npm run pi:dev
```

Abra http://127.0.0.1:5173/education, modo conectado. Contas sintéticas:
`teacher@example.test` e `student@example.test`, senha pública de fixture
`test-adult-only`. O launcher aplica migrations no banco descartável e usa issuer
JWT local; não comprova integração Supabase hospedada. Ctrl+C encerra o ambiente.
Se já há uma instância, encerre-a normalmente em seu terminal e reinicie para carregar a API compilada atual.

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge
npm run pi:test:education
npm run pi:test:http
npm run pi:test:browser
```

Build e regressão geral, sempre no worktree cumulativo:

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge/state/worktrees/task-5
pnpm check
```

Em outra instalação, configurar TEST_DATABASE_URL privadamente para um PostgreSQL
loopback descartável antes de `node scripts/pi-education-types-smoke.mjs`.
Para o teste de migrations, PI_EMPTY_TEST_DATABASE_URL e PI_UPGRADE_TEST_DATABASE_URL
precisam apontar para dois bancos novos, distintos e descartáveis, com `_test_`
no nome. Então execute `node scripts/pi-education-migrations.mjs`.
Nunca usar DATABASE_URL/produção nem copiar credenciais para relatórios.
