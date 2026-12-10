# DevLeague — documentação de produto e arquitetura

> Continuidade vigente: [70 — encerramento e Linux](docs/70_END_OF_DAY_LINUX_HANDOFF.md), [47 — recuperação segura](docs/47_CROSS_DEVICE_SETUP.md). Visual aprovado; não redesenhar nem implementar features antes da apresentação.

> Checkpoint de apresentação aprovado e handoff ChatGPT: [68](docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md). Roteiro vigente e discussões sintéticas isoladas: [69](docs/69_PRESENTATION_DEMO_DATA.md).

> **Apresentação de 11/12/2026:** Standard e Education compartilham conta e sessão
> no frontend React/Vite, com espaços de trabalho próprios. Standard abre no
> Início (`/home`), com Praticar, Arena e Comunidade; Biblioteca em `/practice`.
> Education mantém `/education`.
> **Aplicação:** Standard preserva Biblioteca/Coleções/editor e oferece Arena/Comunidade em demonstrações explícitas; Education tem painéis de turma por papel, com conta e sessão compartilhadas. [Inventário, limites e evidências atuais](docs/64_STANDARD_PILLARS.md).
>
> **Site e acesso:** `/` é a entrada pública; `/pratica` e `/ensino` apresentam os produtos. Veja o [mapa de rotas e sessão](docs/61_PUBLIC_WEBSITE_UNIFIED_LOGIN.md) e a [memória do projeto](knowledge/Home.md).
>
> Entrega acadêmica final: 18/12/2026. A demonstração explícita abre em
> `http://localhost:5173/home?mode=preview`.

> Status: **Standard e Education funcionais no piloto; experiências próprias com sessão compartilhada para apresentação acadêmica**
>
> Última revisão documental: 2026-12-10
>
> Nome: `DevLeague` é um codinome provisório.

DevLeague é uma plataforma Brazil-first de prática e competição em programação. A V0.1 original valida se duas pessoas querem disputar um problema, concluir a partida e jogar novamente.

O [MVP acadêmico do PI](docs/30_PI_MVP_SCOPE.md), com entrega em **18/12/2026**, prioriza **Education, Talent e Platform API** em um piloto local com dados sintéticos e perfis adultos. Arena segue acessível como área secundária. O [ADR-011](docs/16_DECISOES_ARQUITETURAIS.md#adr-011--escopo-acadêmico-do-pi-e-frontend-paralelo) registra a autorização local para introduzir JavaScript ES modules, React e Vite incrementalmente em `apps/web-vite`, com `apps/web` (Next.js) como fallback e o monólito NestJS/TypeScript como backend.

## Estado da implementação

Incrementos de domínio e persistência concluídos:

- workspace pnpm/TypeScript com regras estritas de lint e tipos;
- `packages/domain`: aggregate `Match`, admissão autoritativa por `admission_seq`, resolução de callbacks fora de ordem, timeout, forfeit e `VOID_SYSTEM`;
- política Elo `elo-v1`, sem rating para partida privada ou resultado anulado;
- `packages/persistence`: migração PostgreSQL versionada, repositório transacional para Match/Submission/Rating e outbox;
- finalização idempotente com rating e evento de domínio exatamente uma vez;
- identidade interna, Profile e ConsentRecord append-only na migração `0002`;
- verificação local de JWT Supabase por JWKS assimétrico, issuer e audience;
- endpoints autenticados `POST /users/bootstrap`, `GET /me` e `POST /me/consents`;
- gate de elegibilidade da alpha para conta ativa, termos, privacidade, 18+ e e-mail quando configurado;
- catálogo autenticado `GET /problems` e `GET /problems/{id}`, com paginação, dificuldade e registro de exposição;
- separação física e de consulta entre exemplos públicos e testes privados;
- `packages/application`: porta interna `CodeExecutionPort`, validação de source/limites e adapter fake determinístico que não executa código;
- Practice Run/Submit assíncronos, worker persistente com retry e prioridade para Submit competitivo;
- snapshot, resultado, forfeit e Submit competitivo autenticados;
- matchmaking Redis com heartbeat, faixa progressiva e reserva recuperável antes da criação transacional da partida;
- gateway Socket.IO para `match.join`/`match.resync` e presença mínima;
- OpenAPI 3.0 em `/api/docs` e `/api/docs-json`;
- [API autenticada de Education para o piloto local](docs/33_PI_EDUCATION_HTTP.md), com turmas, matrículas, atividades, entregas e feedback manual;
- [Portal Platform API no Vite](docs/34_PI_PLATFORM_API.md), com quickstart HTTP local e playground simulado;
- pacote público `@devleague/contracts` e [handoff de frontend](docs/18_FRONTEND_HANDOFF.md);
- envelope de erro correlacionado por `X-Request-Id` e CORS por allowlist;
- `apps/api`: liveness `GET /api/v1/health` e readiness PostgreSQL `GET /api/v1/health/ready`;
- testes automatizados ligados aos IDs de regras/requisitos.

Frontend, autenticação Supabase, API, PostgreSQL, Redis e os deploys iniciais de Web/API já existem. O X1 casual pode ser habilitado separadamente com `ALPHA_BROWSER_MATCHES_UNRANKED=true`: ele valida somente exemplos públicos via Wasm no navegador, marca o resultado como não verificado e nunca altera rating. Continuam bloqueantes para competição real: provider de judge, worker de produção, rate limit distribuído, fanout realtime multi-instância e calibração editorial/técnica dos problemas. O ranked permanece protegido por `COMPETITIVE_EXECUTION_ENABLED=false` e `RANKED_MATCHMAKING_ENABLED=false` até existir judge autoritativo.

### Desenvolvimento local

Requisitos: Node.js 24+ e pnpm 11.16+.

```bash
pnpm install
pnpm check
pnpm dev:api
pnpm dev:worker
pnpm dev:matchmaker
```

Com uma instância PostgreSQL disponível, configure `DATABASE_URL` para aplicar as migrações. Use um banco descartável e separado em `TEST_DATABASE_URL` para os testes de integração:

```bash
pnpm db:migrate
pnpm test:integration
```

Os testes de integração são ignorados automaticamente quando `TEST_DATABASE_URL`/`TEST_REDIS_URL` não estão definidos; eles nunca usam as URLs normais como fallback.

Em desenvolvimento, conexões PostgreSQL remotas são bloqueadas por padrão. Prefira PostgreSQL local; `ALLOW_REMOTE_DATABASE=true` é um aceite explícito para um banco remoto de desenvolvimento e nunca deve ser usado como atalho para apontar ferramentas locais à produção. O judge fake exige ainda `ALLOW_FAKE_JUDGE=true` e aceita somente banco em loopback.

Para autenticação, configure um projeto Supabase com chave de assinatura assimétrica e informe `SUPABASE_URL` (ou `SUPABASE_AUTH_ISSUER` e `SUPABASE_JWKS_URL`). As versões vigentes da alpha são definidas por `ALPHA_TERMS_VERSION` e `ALPHA_PRIVACY_VERSION`.

Estrutura atual:

```text
apps/api/          API NestJS
apps/worker/       consumidor de execuções de código
apps/matchmaker/   criação de partidas a partir da fila Redis
packages/application/ casos de uso e portas de infraestrutura
packages/contracts/ contratos públicos para frontend
packages/domain/   regras competitivas sem dependência de infraestrutura
packages/persistence/ persistência PostgreSQL e migrações
packages/redis-infrastructure/ fila e reservas de matchmaking
docs/              especificação e ADRs
```

## Como usar esta documentação

1. Leia [Visão do produto](docs/01_VISAO_DO_PRODUTO.md), [Escopo original da V0.1](docs/02_ESCOPO_MVP_V0_1.md) e [Escopo acadêmico do PI](docs/30_PI_MVP_SCOPE.md).
2. Para comportamento, a fonte de verdade é [Regras de negócio](docs/03_REGRAS_DE_NEGOCIO.md).
3. Para contratos verificáveis, consulte [Requisitos funcionais](docs/05_REQUISITOS_FUNCIONAIS.md) e [não funcionais](docs/06_REQUISITOS_NAO_FUNCIONAIS.md).
4. Para implementação, leia [Arquitetura](docs/07_ARQUITETURA_DO_SISTEMA.md), [Dados](docs/08_MODELO_DE_DADOS.md), [API](docs/09_API_SPEC.md), [Judge](docs/10_CODE_JUDGE_SPEC.md) e [Realtime](docs/11_REALTIME_MATCH_SPEC.md).
5. Agentes de implementação devem cumprir [CODEX_INSTRUCTIONS](docs/17_CODEX_INSTRUCTIONS.md).

Em divergências, siga a ordem de precedência: decisão aprovada/ADR aceita → regra de negócio → requisito → especificação técnica → especificação de tela. O recorte do PI prevalece para a entrega acadêmica nos pontos aprovados pelo ADR-011. Registre e resolva inconsistências antes de implementar.

## Índice

| Documento | Fonte principal para |
|---|---|
| [01 — Visão](docs/01_VISAO_DO_PRODUTO.md) | proposta, público e princípios |
| [02 — Escopo MVP](docs/02_ESCOPO_MVP_V0_1.md) | inclusão, exclusão e critérios de saída |
| [03 — Regras](docs/03_REGRAS_DE_NEGOCIO.md) | regras competitivas e de produto |
| [04 — Fluxos](docs/04_FLUXOS_DE_USUARIO.md) | jornadas e exceções |
| [05 — RF](docs/05_REQUISITOS_FUNCIONAIS.md) | comportamento verificável |
| [06 — RNF](docs/06_REQUISITOS_NAO_FUNCIONAIS.md) | qualidade, segurança, privacidade e SLOs |
| [07 — Arquitetura](docs/07_ARQUITETURA_DO_SISTEMA.md) | containers, módulos e implantação |
| [08 — Dados](docs/08_MODELO_DE_DADOS.md) | entidades, invariantes e retenção |
| [09 — API](docs/09_API_SPEC.md) | HTTP, erros e idempotência |
| [10 — Judge](docs/10_CODE_JUDGE_SPEC.md) | execução não confiável e providers |
| [11 — Realtime](docs/11_REALTIME_MATCH_SPEC.md) | eventos e lifecycle de partida |
| [12 — Design system](docs/12_DESIGN_SYSTEM.md) | identidade, tokens e componentes |
| [13 — Telas](docs/13_ESPECIFICACAO_DE_TELAS.md) | estados e comportamento das telas |
| [14 — Testes](docs/14_TESTING_STRATEGY.md) | estratégia e casos críticos |
| [15 — Roadmap](docs/15_ROADMAP.md) | horizontes e checkpoints |
| [16 — ADRs](docs/16_DECISOES_ARQUITETURAIS.md) | decisões e consequências |
| [17 — Agentes](docs/17_CODEX_INSTRUCTIONS.md) | regras para futuras mudanças |
| [30 — MVP acadêmico do PI](docs/30_PI_MVP_SCOPE.md) | recorte local aprovado, sequência, estado e critérios de aceite |

### Horizontes futuros

As notas abaixo registram as propostas completas. O PI aprova o recorte local descrito no documento 30.

[Education](docs/future/EDUCATION.md) · [VS Code](docs/future/VSCODE_EXTENSION.md) · [Talent](docs/future/TALENT.md) · [Platform API](docs/future/PLATFORM_API.md) · [Marketplace](docs/future/MARKETPLACE.md) · [Monetização](docs/future/MONETIZACAO.md) · [Integridade e IA](docs/future/INTEGRIDADE_E_IA.md)

## Vocabulário normativo

- **MUST / DEVE**: obrigatório para aceitar a V0.1.
- **SHOULD / DEVERIA**: esperado; desvio exige justificativa registrada.
- **COULD / PODE**: opcional, sem bloquear o MVP.
- **FUTURE**: não implementar sem mudança explícita de escopo.
- **DECISÃO PENDENTE**: depende de aprovação antes da implementação relacionada.

## Decisões aprovadas

- Alpha fechada temporariamente restrita a participantes **18+**, sem infraestrutura complexa de verificação etária.
- Partidas privadas são **unranked**; apenas matchmaking competitivo público altera rating.
- A V0.1 usará execução gerenciada após diligência de fornecedor; provider ainda não selecionado.
- O domínio depende de uma porta interna simples de execução, nunca da API específica do provider.

## Gates da alpha competitiva

1. Contratar e validar o provider de judge conforme ADR-004 e `10_CODE_JUDGE_SPEC.md`.
2. Realizar teste técnico (spike descartável) de latência, concorrência, callbacks, limites e retenção com credenciais de avaliação.
3. Validar termos da alpha, aviso de privacidade, base legal, retenção e processo de direitos do titular com assessoria jurídica brasileira.
4. Calibrar problemas e limites em Python, JavaScript, TypeScript, Lua e C++ com soluções de referência.

## Área de escolas — demonstração

A rota pública `/schools` apresenta a área do professor com busca e seleção de
turmas, criação de turma e rascunhos de atividades com prazo e orientações.
O fluxo demonstrativo usa dados fictícios em memória e restaura os exemplos
ao recarregar ou sair da página.

Inicie com `pnpm dev:web` e abra `http://localhost:3000/schools`.
Veja [o escopo e a validação](docs/27_ESCOLAS_FRONTEND_2026_12_04.md).

## Recuperação do piloto — 08/12/2026

O worktree acadêmico agora oferece Education e Talent conectados à API NestJS e
PostgreSQL, com revisão humana, além das prévias isoladas e do portal `/developers`.
A validação local usa identidades sintéticas separadas e JWKS ES256 descartável;
não equivale a testar Supabase hospedado. O Next.js permanece como fallback.

Consulte [recuperação, comandos e evidências](docs/35_PI_RECOVERY_2026_12_08.md) e
[Talent: persistência, HTTP e rollback](docs/36_PI_TALENT_PERSISTENCE_HTTP.md).
A demonstração local é iniciada com `npm run pi:dev` na pasta do bridge, ou
`pnpm dev:pi:fixture` neste worktree com TEST_DATABASE_URL descartável. Os gates
competitivos e a restrição do piloto a dados adultos sintéticos continuam ativos.

## Continuar em outro computador

Use a branch de desenvolvimento `feat/standard-practice` e siga
[docs/47_CROSS_DEVICE_SETUP.md](docs/47_CROSS_DEVICE_SETUP.md). Esse guia cobre
Vite demonstrativo, configuração pública para Render/Supabase e preservação de
checkouts entre computadores. A Session pooler do piloto hospedado já foi validada;
trocar de computador não exige deploy de backend ou migração. O bridge é opcional.

## Prática individual Standard

O Vite oferece `/dashboard`, `/practice` e `/practice/:problemId` conectados ao
catálogo autenticado e a rascunhos privados por conta, versão e linguagem.
`/dashboard?mode=preview` mantém a demonstração local separada, sem importação
automática de código. Consulte [contratos, migration e validação local](docs/52_STANDARD_SYNCHRONIZED_DRAFTS.md).

A retomada de 09/12/2026 concluiu o [aceite Standard e a regressão Education hospedados](docs/55_STANDARD_HOSTED_ACCEPTANCE.md).
Os [refinamentos seguintes de prática](docs/56_STANDARD_PRACTICE_REFINEMENTS.md) foram
[verificados no Preview protegido de Standard](docs/57_STANDARD_COURSE_HANDOFF.md).
Para continuar no curso, use o [guia atualizado entre computadores](docs/47_CROSS_DEVICE_SETUP.md).
