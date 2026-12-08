# 48 — Education, experiência de produto — 08/12/2026

## Escopo e decisões

Incremento local em hosting/render-pilot. Atende PI-EDU-001/002/004/005 e preserva PI-SEC-001 e ADR-011.
A demonstração agora tem início do professor/aluno, turmas, atividades e correções.
O modo conectado mantém os serviços e as telas existentes. Recebe o formulário de rubrica
com campos individuais e a passagem de linguagem ao Monaco, compartilhados com a prévia.

O diagnóstico encontrou uma lacuna entre a prévia de texto vazia e as capacidades do
modo conectado. A nova prévia usa dados adultos fictícios e componentes reais de autoria,
enunciado, entrega, Monaco e resultado. Os dados ficam em memória e reiniciam no reload.
Nenhuma falha HTTP ativa a demonstração automaticamente. A URL mode=preview permite abrir
diretamente a demonstração, com educationView para a seção e activity para uma atividade.
IDs gerados nesta sessão deixam de existir ao recarregar.

A visão inicial deriva a fila de revisões das entregas disponíveis. Turmas têm busca por
contexto, atividades têm busca por título e filtro de situação. Autoria usa as três etapas
existentes. Projeto exige requisitos, entregáveis e rubrica antes de publicar.
Revisões usam pontos por critério, soma em centésimos, rascunho privado e publicação explícita.
Versões novas preservam um snapshot da entrega criada na demonstração.
O aluno pode salvar rascunho, informar marcos e referências de projeto e enviar para revisão.
O exemplo inicial tem uma entrega de exercício para permitir explorar a fila imediatamente.

Reutilizados AssignmentForm, AssignmentBrief, AssignmentEditor, StudentWork, Delivery,
Grade e CodeEditor. Nenhuma biblioteca de componentes ou animação adicionada.
CSS com transições de 160 ms e reduced motion. Tokens existentes, Switzer e marca original.
O componente anterior education-workspace permanece disponível no código e seus testes
de domínio continuam válidos. Talent, Arena, portal e landing mantêm seus componentes.

## Pesquisa e ferramentas

Skill lida e aplicada nesta sessão — vercel:react-best-practices.
frontend-design, ui-ux-pro-max, web-design-guidelines, improve-animations, animate,
playwright, webapp-testing e vercel-composition-patterns não constavam no catálogo.
Playwright do próprio workspace foi usado diretamente.

Referências públicas consultadas nesta sessão

- https://linear.app/ — navegação por área, contexto e lista de trabalho.
- https://vercel.com/design e https://vercel.com/design/guidelines — foco,
  composição, semântica, URL e estados de interação.
- https://support.google.com/edu/classroom/answer/6020265?hl=pt-BR — separação
  entre autoria, rascunho, publicação e devolução.
- https://leetcode.com/problems/two-sum/ — enunciado, exemplos e código agrupados
  como partes de uma mesma atividade. Nenhum conteúdo do problema foi copiado.
- https://reactbits.dev/components/stepper — orientação por etapas. Implementação
  existente reaproveitada. Nenhum código da biblioteca incorporado.
- https://motion.dev/docs/react-accessibility — preferência por movimento reduzido.
- https://motion-primitives.com/docs/transition-panel — tentativa de acesso falhou.

Não houve incorporação de código externo. Dependências e licenças de componentes
externos não passaram a integrar o projeto.

## Contratos existentes

education-api.js permanece a fonte operacional. Já oferece workspace e vínculo,
turmas, matrícula, autoria/edição por versão, publicação, progresso, student-draft,
submissões, feedback com scores e publicação de feedback.
Reutilizar esses contratos ao integrar a nova apresentação à API.
O servidor continua responsável por autorização, validação e persistência.

## Backlog de integração

### P0 — Apresentação compartilhada

Tela afetada — início, turmas, atividades e correções do novo shell.
Usar os endpoints existentes por adaptador de apresentação e testar com API local e
PostgreSQL descartável. Nenhum endpoint novo é necessário para o recorte de uma turma.
A prévia atual usa um aluno fictício por turma. Filtros por aluno e revisão sequencial
de múltiplos alunos precisam ser ligados às submissões reais antes de declarar esse
fluxo completo no novo shell.

### P1 — Fila agregada de correções, proposta

GET /api/v1/education/organizations/{organizationId}/reviews
Query proposta — classroomId opcional, assignmentId opcional, status=pending|published,
cursor opcional e limit entre 1 e 50.
Resposta proposta — {items:[{classroomId,assignmentId,assignmentVersion,studentId,
submittedAt,feedbackStatus}],nextCursor:null|string}.
Autenticação — JWT Supabase verificado pelo backend.
Autorização — professor vinculado à organização e dono de cada turma retornada.
Validação — UUID canônico, enums e cursor opaco. Ordenação estável por entrega e ID.
Erros — 400 query inválida, 401 sessão ausente, 403 vínculo insuficiente, 503 dependência indisponível.
Persistência — leitura das entregas e feedback existentes, sem schema novo presumido.
Prioridade — P1, evita carregar individualmente todas as atividades para montar a fila.

### P2 — Convites, proposta

POST /api/v1/education/organizations/{organizationId}/classrooms/{classroomId}/invitations
Corpo proposto — {expiresInHours:24}.
Resposta proposta — {invitationId,joinUrl,expiresAt}.
Autenticação — JWT verificado. Autorização — professor dono da turma.
Validação — prazo entre 1 e 168 horas, limite por turma e proteção contra repetição.
Erros — 400 prazo inválido, 401, 403, 404 turma, 409 limite e 503 dependência.
Persistência — token aleatório com hash, validade e revogação. Nunca registrar token em logs.
Prioridade — P2. Fluxo de aceite exige especificação e revisão próprias.
A matrícula por ID existente continua operacional no modo conectado.

## Evidências

Executar node scripts/pi-education-product-smoke.mjs com Vite na porta 5173.
O script cobre criação de turma, exercício e projeto, publicação, entrega, rascunho,
Monaco/texto, revisão privada, nota publicada, rotas diretas, refresh, diálogo por
teclado e foco. Capturas e report.json ficam em output/playwright/education-product.
before.png registra a prévia original do HEAD antes da implementação.
after-home.png, after-review.png, author-exercise.png, author-project.png,
student-exercise.png, student-project.png e activities-1440/768/320.png são capturas reais.

Limitações — API conectada com banco não executada nesta sessão, Safari/Firefox e leitor
de tela não testados. Filtros por aluno, convites e agregações entre turmas dependem
do backlog acima. Os marcos de autoria ainda usam o campo textual existente.
O favicon ausente retorna 404, excluído explicitamente da lista de falhas do smoke.
O aviso de tamanho do chunk Monaco permanece. Testes responsivos automatizados
cobrem a lista de atividades nos três tamanhos e o diálogo por teclado em 320 px.
Isso não equivale a uma auditoria completa de todas as telas em todos os tamanhos.

Resultados finais desta sessão

- ESLint de apps/web-vite/src — PASS, zero warnings.
- Testes frontend — 12 PASS, zero falhas e zero skips.
- Build Vite com Node 24.21.0/pnpm 11.16.0 — PASS; aviso de chunk Monaco >500 kB.
- Smoke de produto no Chrome — PASS, sem pageerrors e sem respostas HTTP >=400
  nos recursos observados, exceto favicon.ico explicitamente excluído.
- Contraste calculado dos tokens — texto/canvas 17,51:1; muted/surface 8,81:1;
  texto/vermelho 6,22:1. Isso cobre os pares citados, não todo o produto.
- Landing, Talent, Developers e Arena — smoke de abertura HTTP 200.
- Windows — cmd.exe encontrado. A sessão de teste precisou adicionar temporariamente
  APPDATA/npm ao PATH para scripts pnpm aninhados. Nenhuma alteração persistente do PATH.
- Prettier 3.8.1 usado como ferramenta temporária via npm exec; nenhum manifesto ou
  lockfile alterado. O servidor existente permaneceu disponível com HMR.

Checkpoint local — os oito arquivos estão preparados no índice do Git para revisão.
O commit foi tentado e bloqueado pela ausência de user.name/user.email nesta máquina.
HEAD continua 441f01a7aadde086b81fa01e3e4468e57aa9a610. A identidade de autoria precisa
ser configurada pelo proprietário. Nenhum push ocorreu. Capturas são artefatos locais
ignorados pelo Git.

## Continuação em 08/12/2026

O shell, navegação, overview, lista pesquisável de alunos e fila de revisão passaram
para componentes compartilhados. Consulte docs/49_EDUCATION_SHARED_INTEGRATION.md
para o estado atual da integração e a recuperação do PostgreSQL no Render.
