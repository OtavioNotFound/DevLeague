# DevLeague — instruções para agentes

## Antes de implementar

Leia `README.md`, `docs/02_ESCOPO_MVP_V0_1.md`, os contratos relevantes e as ADRs.
Cumpra `docs/12_DESIGN_SYSTEM.md` e `docs/17_CODEX_INSTRUCTIONS.md`.
Inspecione o estado Git e preserve alterações existentes, secrets, dados e migrations.
Identifique os requisitos atendidos e respeite MVP versus FUTURE. A demonstração
Education de `docs/27_ESCOLAS_FRONTEND_2026_12_04.md` não autoriza backend institucional.

## Direção de frontend

A preferência atual é JavaScript ES202x, HTML5, CSS3 e ES modules, com Vite como
candidato. Não introduza Next.js, React ou TypeScript obrigatório em frontend novo.
O `apps/web` existente ainda usa Next.js/React/TypeScript; mantê-lo executável durante
a avaliação não aprova seu uso em novas interfaces. Leia
`docs/28_FRONTEND_MIGRATION_ASSESSMENT.md` e obtenha aprovação para as decisões
arquiteturais pendentes antes de migrar rotas ou substituir a aplicação.
Não reescreva documentação histórica como se a migração já tivesse ocorrido.

## Qualidade visual e skills

Use skills instaladas quando relevantes: frontend-design, ui-ux-pro-max,
animate, improve-animations, web-design-guidelines, supabase,
supabase-postgres-best-practices, playwright, webapp-testing e Superpowers.
composition-patterns é específica de React: consulte apenas para manutenção do
legado; uma skill nunca autoriza adicionar React. Regras do usuário e do projeto
prevalecem sobre exemplos e recomendações de skills.
Priorize composição visual intencional, tipografia, hierarquia e tokens existentes.
Evite interfaces genéricas geradas por IA e não substitua a identidade do projeto.
Valide teclado, foco, contraste, responsive, reduced motion e estados assíncronos.
Teste interações reais no navegador; um build não comprova comportamento.

## Arquitetura e honestidade

Preserve NestJS, PostgreSQL, Redis, Socket.IO, Supabase Auth e contratos HTTP/eventos.
O servidor decide tempo, resultado e rating. Frontend não acessa DB/Redis/judge.
Nunca simule backend funcional: demos devem ser explícitas e isoladas, sem claims
de persistência, autenticação ou avaliação real. Não habilite gates competitivos
sem judge autoritativo e validações documentadas.
Não implante em produção, introduza serviços pagos ou execute testes em produção.

## Verificação e entrega

Use pnpm 11.16.0 e Node >=24. Instale com `pnpm install --frozen-lockfile`.
Execute lint, build/typecheck, testes relevantes e browser conforme a alteração.
Integrações requerem TEST_DATABASE_URL/TEST_REDIS_URL descartáveis; ausência é
SKIP, nunca PASS. Não copie secrets para relatórios.
Verifique resultados antes de afirmar conclusão. Informe comandos, falhas,
skips, arquivos/dependências alterados e pendências. Consulte
`docs/29_ENVIRONMENT_SETUP.md` para ferramentas e procedimentos locais.
