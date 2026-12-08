# 33 — API HTTP de Education no PI

> Extensão compatível de 08/12/2026: configuração por versão, projetos, rascunho/progresso e assessment de rubrica estão documentados em 38_EDUCATION_EXERCICIOS_PROJETOS.md. O contrato inicial abaixo é histórico; os campos novos são aditivos.


DLB-9 expõe a persistência de Education no monólito NestJS para o piloto local com organizações fictícias e adultos sintéticos. O incremento cobre a parte HTTP de PI-EDU-001 e PI-SEC-001, conforme o ADR-011. Os dados persistem no PostgreSQL utilizado pela API. A integração dos frontends com este contrato fica fora deste incremento.

## Identidade e provisionamento

Use `Authorization: Bearer <JWT>` em todas as rotas. O guard existente verifica o JWT Supabase e o servidor resolve o subject para o ID interno de `app_user`. A conta precisa estar ativa e ter os aceites vigentes, com declaração de 18+. A política comum de e-mail verificado é aplicada quando configurada. A API de Education responde 404 em `NODE_ENV=production`, antes de consultar a identidade.

O operador do piloto provisiona organizações e vínculos `TEACHER` e `STUDENT` para contas sintéticas como descrito no [contrato de persistência](32_PI_EDUCATION_PERSISTENCE.md). Use o ID interno da conta na matrícula e na revisão. Cada ID enviado na rota apenas identifica o recurso solicitado. Em cada transação o store verifica o vínculo efetivo, a organização, o papel e a propriedade da turma ou a matrícula do aluno. A submissão sempre usa o aluno da sessão.

## Rotas

A tabela usa a base `C = /api/v1/education/organizations/{organizationId}/classrooms`, `T = C/{classroomId}` e `A = T/assignments/{assignmentId}`. IDs seguem o formato canônico de UUID com hífens.

| Método e rota | Quem pode chamar | Corpo JSON | Sucesso |
| --- | --- | --- | --- |
| `POST C` | Professor vinculado à organização | `{ "name": "Turma piloto" }` | 201, `{ organizationId, classroomId, name }` |
| `GET T` | Professor dono da turma | — | 200, `{ organizationId, classroomId, name, enrollments, assignments }` |
| `PUT T/enrollments/{studentId}` | Professor dono da turma, para aluno ativo da mesma organização | Vazio ou `{}` | 204 |
| `POST T/assignments` | Professor dono da turma | `{ "title": "Atividade", "instructions": "Descreva a solução." }` | 201, versão 1 em rascunho |
| `PUT A/draft` | Professor dono da turma | `{ "version": 1, "title": "Atividade", "instructions": "Descreva a solução." }` | 200, versão em rascunho |
| `PUT A/publication` | Professor dono da turma | `{ "version": 1 }` | 200, versão publicada |
| `GET T/progress` | Aluno matriculado | — | 200, lista de progresso do aluno |
| `GET A?version=1` | Aluno matriculado | — | 200, `{ assignment, submission, feedback }` para a própria sessão |
| `POST A/submissions` | Aluno matriculado | `{ "version": 1, "body": "Minha solução." }` | 201, entrega |
| `GET A/submissions` | Professor dono da turma | — | 200, lista de `{ submission, feedback }` |
| `PUT A/submissions/{studentId}/feedback` | Professor dono da turma | `{ "body": "Comentário do professor." }` | 200, feedback em rascunho |
| `PUT A/submissions/{studentId}/feedback/publication` | Professor dono da turma | Vazio ou `{}` | 200, feedback liberado |

- A versão de atividade tem `{ assignmentId, version, title, instructions, publishedAt }`. `publishedAt` é nulo no rascunho e uma data ISO 8601 UTC após a publicação. O detalhe do aluno recebe uma versão publicada específica via `version` ou, sem o parâmetro, a última publicada.
- A turma recuperada pelo professor retorna `enrollments` como lista de `{ studentId }` e `assignments` com a última versão de cada atividade, incluindo rascunhos. Use o ID retornado na criação para reabrir a turma.
- A entrega tem `{ studentId, assignmentVersion, body, submittedAt }`. O feedback tem `{ body, releasedAt }`. Na revisão do professor, `feedback` é nulo até haver um rascunho e `releasedAt` é nulo até que ele o libere. No detalhe do aluno, `submission` é nulo até a própria entrega e `feedback` só tem valor após a liberação.
- Cada item de progresso tem `{ assignmentId, title, publishedVersion, publishedAt, submittedVersion, submittedAt, feedbackReleasedAt }`. A lista contém uma linha por atividade publicada, pela última versão publicada. `submittedVersion` preserva a versão respondida. Os campos de entrega e liberação ficam nulos quando não se aplicam à sessão. Uma turma sem atividades publicadas retorna `[]`.
- As propriedades de entrada são exatas. Textos são obrigatórios, com 1 a 160 pontos de código no nome e título, 1 a 10.000 nas instruções e no feedback e 1 a 20.000 na entrega. Campos com somente espaços, caractere nulo ou Unicode malformado são recusados. O limite de corpo JSON do adaptador HTTP também se aplica. Versões no JSON são inteiros entre 1 e 2.147.483.647. Datas são atribuídas pelo banco. As listas são para a turma do piloto e retornam em uma resposta, sem paginação.
- Matrícula e publicações repetidas preservam o registro e a data originais. Após publicar uma atividade, envie a versão seguinte para abrir outro rascunho. A entrega é única por atividade e aluno, vinculada à versão publicada mais recente na hora do envio. Versão obsoleta ou nova tentativa após entrega recebe 409. A liberação do feedback exige um rascunho e encerra a edição. As criações de turma e atividade são feitas por POST e criam novos recursos a cada sucesso.

## Erros

As rotas usam o [envelope de erro existente](09_API_SPEC.md#2-envelope-de-erro), com `X-Request-Id`. O payload de erro não inclui o texto submetido ou o feedback.

| HTTP | Código | Condição |
| --- | --- | --- |
| 400 | `EDUCATION_INVALID_BODY`, `EDUCATION_INVALID_ID`, `EDUCATION_INVALID_VERSION`, `EDUCATION_INVALID_TEXT` | Payload, ID, versão ou texto inválido |
| 401 | `UNAUTHORIZED` | Token ausente, inválido ou expirado |
| 403 | `ALPHA_NOT_ELIGIBLE` | Conta fora da política de elegibilidade |
| 404 | `USER_NOT_BOOTSTRAPPED` | JWT válido sem identidade interna |
| 404 | `EDUCATION_ACCESS_DENIED` | Recurso indisponível para a sessão, incluindo acesso cruzado e versão ainda em rascunho |
| 409 | `EDUCATION_CONFLICT` | Estado incompatível, como entrega duplicada, versão obsoleta, revisão sem entrega ou liberação sem rascunho |
| 503 | `SERVICE_UNAVAILABLE` | Verificador JWT sem configuração |

## Migração

O incremento depende da migração existente `0014_education_persistence.sql`. As rotas usam as tabelas e restrições já documentadas no [DLB-8](32_PI_EDUCATION_PERSISTENCE.md#upgrade-e-rollback).

## Evidências no worktree

Verificações locais com Node.js 26.13.0 e pnpm 11.16.0, usando um diretório temporário dentro do worktree para o Vitest e removendo `TEST_DATABASE_URL` e `TEST_REDIS_URL` das execuções.

| Comando ou verificação | Resultado |
| --- | --- |
| `pnpm --filter @devleague/api... --recursive --sort run build` | Passou. |
| `pnpm --filter @devleague/api... --recursive --sort run typecheck` | Passou. |
| `pnpm exec eslint apps/api/src packages/persistence/src --max-warnings=0` | Passou. |
| `pnpm --filter @devleague/api... --recursive --sort --stream run test` | Passou nas suítes sem serviços. |
| `pnpm --filter @devleague/api exec vitest run src/education/education.test.ts` | 12 testes passaram. |
| `pnpm --filter @devleague/persistence exec vitest run src/education/education-store.integration.test.ts src/education/education-migration.test.ts` | 3 verificações passaram e 5 testes de PostgreSQL ficaram ignorados. Os casos pendentes incluem o isolamento entre tenants e a visibilidade do feedback nas consultas reais. |
| `pnpm --filter @devleague/web --filter @devleague/web-vite --recursive --sort run test` | Passou nos dois frontends. |
| `pnpm test:integration` | 16 testes da Arena e 1 de Redis ficaram ignorados. |
| NestJS e Express em memória | 26 verificações passaram. As 12 rotas responderam 401 sem token e 404 em modo de produção. Um JWT de emissor incorreto recebeu 401 e um JWT assinado localmente com campo de aluno indevido na submissão recebeu 400. |
| `git diff --check` | Passou. |

O teste HTTP em memória usou o módulo compilado, o guard real e uma chave efêmera de teste, com o loop da Arena desativado e sem abrir porta. A instalação de `0014` em banco vazio, o upgrade de `0013`, a sequência completa com sessões separadas e os testes em navegador seguem pendentes por falta de um PostgreSQL descartável e de uma sessão Supabase local autorizada no ambiente da tarefa.
