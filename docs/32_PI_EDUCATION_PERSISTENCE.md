# 32 — Persistência de Education no PI

DLB-8 entrega a base PostgreSQL de [PI-EDU-001 e PI-SEC-001](30_PI_MVP_SCOPE.md#critérios-de-aceite), conforme o ADR-011. O piloto usa organizações fictícias, identidades internas de adultos sintéticos e conteúdo textual. As tabelas `devleague.education_*` referenciam `app_user` para identidade. As tabelas e fluxos de Match, Rating e execução permanecem independentes.

## Contrato interno

`EducationStore` é exportado por `@devleague/persistence` e usa o cliente PostgreSQL do monólito. Cada operação recebe um `EducationActor` com o `app_user.id` resolvido pelo servidor a partir de uma sessão verificada. O store verifica a conta ativa, seu vínculo e o papel cadastrado dentro da mesma transação da operação. Os escopos de turma e atividade exigem `organizationId`, `classroomId` e, quando aplicável, `assignmentId`. Conhecer um ID de outro tenant ou enviar um campo extra de papel não concede acesso.

Organização e papéis `TEACHER` e `STUDENT` são provisionados pelo operador local para as contas sintéticas. Cada conta tem um papel por organização. O store não expõe criação de tenant nem concessão de papel. Por meio de chaves estrangeiras compostas, o banco exige que o dono da turma seja professor e que o aluno matriculado pertença à mesma organização no papel de aluno.

| Métodos | Autorização e comportamento |
| --- | --- |
| `createClassroom`, `enrollStudent` | Professor da organização cria turma própria. O dono da turma matricula um aluno ativo já provisionado na mesma organização. Repetir uma matrícula é idempotente. |
| `createAssignment`, `saveDraft`, `publishAssignment` | Dono da turma cria a versão 1 como rascunho. `saveDraft` recebe o número da versão editável. Após a publicação, a próxima edição cria a versão seguinte. Cada atividade tem no máximo um rascunho. Salvamentos do mesmo rascunho seguem a ordem de aquisição do lock da atividade. Publicar novamente a mesma versão devolve a publicação original. O banco impede alterações em versões publicadas. |
| `listPublishedAssignments`, `readStudentAssignment` | Aluno matriculado lista a última versão publicada por atividade e pode ler uma versão publicada específica. A leitura inclui a própria entrega, se houver, com a versão respondida e somente o feedback já liberado. |
| `submit` | Aluno matriculado envia texto à versão publicada mais recente. O número é explícito para identificar solicitações obsoletas. A entrega preserva a versão respondida. A chave única permite uma entrega por aluno e atividade, inclusive entre versões. Uma nova tentativa, inclusive concorrente, recebe conflito e preserva a entrega original. |
| `listSubmissions`, `saveFeedback`, `releaseFeedback` | Dono da turma consulta entregas e redige feedback manual por aluno. A revisão começa como rascunho. A liberação exige rascunho, é idempotente e encerra a edição pelo store. |

Falhas de vínculo, papel e visibilidade usam `StoreRuleError` com código `EDUCATION_ACCESS_DENIED`. Transições e entregas incompatíveis usam `EDUCATION_CONFLICT`. Campos de texto inválidos usam `EDUCATION_INVALID_TEXT`. Os limites são 160 caracteres para nome/título, 10.000 para instruções/feedback e 20.000 para a entrega. Conteúdo, entrega e feedback são texto, e os horários de publicação, entrega e liberação vêm do banco.

## Upgrade e rollback

A migração `0014_education_persistence.sql` é aditiva após `0013_match_ready_check.sql`. Cria o conjunto Education, suas restrições, índices e o trigger de imutabilidade. A aplicação em banco vazio segue a sequência normal do migrador com checksum. O upgrade de `0013` dispensa backfill e provisionamento automático. O serviço do monólito é a fronteira autorizada de acesso ao store. O schema novo não concede acesso público.

Para rollback operacional, reverta primeiro os consumidores do store. O schema aditivo pode permanecer instalado enquanto o código anterior roda. Se também for necessário remover o schema em um banco local descartável, faça a remoção transacional em ordem de dependência, de `education_feedback` até `education_organization`, e então remova a função `devleague.education_guard_published_version()`. Em uma reversão manual controlada, retire exclusivamente a entrada de `0014_education_persistence.sql` de `devleague.schema_migration` na mesma transação. A remoção descarta todo o histórico de Education e preserva as identidades e os registros da Arena.

Ao fim do piloto, o operador descarta entregas e feedback sintéticos e remove as organizações de teste com as respectivas turmas, versões, matrículas e vínculos. Em um banco efêmero dedicado, descarte o banco inteiro. Em um banco compartilhado exclusivamente pelo piloto local, use IDs das organizações de teste em uma transação, apague primeiro as entregas, depois as turmas e, por último, as organizações. Remova identidades sintéticas apenas se elas forem exclusivas do piloto e nenhuma outra área depender delas. Exclua dumps e cópias locais usados no exercício. Conteúdo de atividade, entrega, feedback e dados de identificação ficam fora dos logs.

## Próximo incremento de API

Conectar os casos de uso a um módulo Education do NestJS. Resolver o ator pela autenticação existente e aplicar o gate de conta adulta antes de chamar o store. Validar IDs, versões e textos na entrada, mapear indisponibilidade sem revelar existência em outro tenant e mapear conflitos. Implementar a jornada de criação da turma até leitura do feedback com sessões separadas. Os frontends continuam com sua integração atual neste incremento. A aceitação completa de PI-EDU-001 depende das rotas e da jornada com recarga e nova sessão.

## Verificação

O coordenador deve executar o comando abaixo com `TEST_DATABASE_URL` já configurada para um banco PostgreSQL descartável da instância loopback, com porta e usuário explícitos e um nome como `devleague_test_edu`. A suíte valida o destino antes de migrar e ignora `DATABASE_URL`. Execute apenas este arquivo durante o teste de Education. Os testes de Arena têm sua própria limpeza de banco.

```bash
pnpm --filter @devleague/persistence exec vitest run src/education/education-store.integration.test.ts
```

Execute em um banco vazio e em outro previamente migrado até `0013` para validar instalação e upgrade. A suíte verifica reexecução do migrador e, quando encontra o schema anterior, cria uma identidade sintética antes da migração e verifica sua preservação. O worker executa as verificações sem banco, pois não tem acesso de rede à instância do coordenador.

### Resultado no worktree

```bash
pnpm --filter @devleague/api... --filter @devleague/worker... --filter @devleague/matchmaker... --recursive --sort run build
pnpm --filter @devleague/api... --filter @devleague/worker... --filter @devleague/matchmaker... --recursive --sort run typecheck
pnpm exec eslint packages/persistence/src --max-warnings=0
mkdir -p node_modules/.cache/dlb8-vitest
env -u TEST_DATABASE_URL -u TEST_REDIS_URL TMPDIR="$PWD/node_modules/.cache/dlb8-vitest" pnpm --filter @devleague/api... --filter @devleague/worker... --filter @devleague/matchmaker... --recursive --sort --stream run test
env -u TEST_DATABASE_URL -u TEST_REDIS_URL TMPDIR="$PWD/node_modules/.cache/dlb8-vitest" pnpm --filter @devleague/persistence test
```

Build, tipos, lint e testes sem banco passaram. Em persistência, foram 19 testes aprovados e 21 ignorados pelo gate de integração, dos quais 5 de Education e 16 da Arena. A primeira execução do Vitest falhou ao criar diretórios em `/tmp`. A reexecução passou com o diretório temporário dentro do worktree. A instalação em PostgreSQL real e o upgrade de `0013` aguardam a execução do coordenador.

A linha de base de integração da Arena fornecida pelo operador registra 13 testes aprovados e 3 falhas herdadas. A finalização duplicada retorna alterações de rating em ordem diferente. A fixture de timeout viola `match_check`. A fixture de prontidão espera o problema antes da hora.
