# 30 — Escopo do MVP acadêmico do PI

> Atualização aprovada em 08/12/2026: Education passa a ser a prioridade exclusiva. Exercícios, projetos por referência e rubricas manuais estão no recorte do documento 38; Talent/API/Arena são preservados sem expansão.


**Entrega em 18/12/2026.** Piloto acadêmico local com contas de teste que representam adultos, organizações fictícias e dados sintéticos. Education, Talent e Platform API são as prioridades. Arena fica acessível como área secundária. O objetivo é demonstrar fluxos completos e verificáveis, com persistência em Education e Talent. O protótipo em memória serve para validar a interface.

## Decisão e fontes de verdade

O [ADR-011](16_DECISOES_ARQUITETURAIS.md#adr-011--escopo-acadêmico-do-pi-e-frontend-paralelo) e este recorte prevalecem nos pontos aprovados para o PI. A [V0.1 original](02_ESCOPO_MVP_V0_1.md) continua sendo a referência de escopo competitivo da Arena. Em divergências, siga a precedência do [README](../README.md): decisão aprovada/ADR aceita → regra de negócio → requisito → especificação técnica → especificação de tela. Registre e resolva a divergência antes de implementar. Os briefs de [Education](future/EDUCATION.md), [Talent](future/TALENT.md) e [Platform API](future/PLATFORM_API.md) são referências de horizonte futuro. Só o recorte descrito aqui está aprovado para o PI.

O operador local autoriza introduzir JavaScript ES modules, React e Vite de forma incremental em `apps/web-vite`. `apps/web` em Next.js continua disponível como fallback. Consuma os contratos HTTP e schemas existentes onde aplicáveis, preserve a identidade visual e siga o [design system](12_DESIGN_SYSTEM.md). Use o monólito NestJS/TypeScript e PostgreSQL para a persistência aprovada. Preserve regras de negócio, contratos, dados e gates. Mantenha atividades, avaliações e seus resultados separados de Match e Rating. O frontend usa a API do monólito para dados e ações.

## Critérios de aceite

| ID | Evidência exigida no piloto local |
|---|---|
| PI-EDU-001 | Um professor cria uma turma, matricula uma conta de aluno adulto sintético e publica uma atividade. Em sessão própria, o aluno matriculado lê a atividade e envia uma submissão. O professor abre a entrega, registra e publica feedback manual. O aluno vê seu resultado e o feedback. Turma, matrícula, publicação, submissão e resultado são recuperáveis da API após recarregar e abrir novas sessões. |
| PI-TAL-001 | Um responsável de empresa fictícia publica uma avaliação com critérios. Em sessão própria, o candidato adulto sintético dá opt-in explícito para a avaliação e envia sua solução. Um revisor humano autorizado registra e publica o resultado. O candidato acessa seu próprio resultado. Avaliação, opt-in, submissão e revisão são recuperáveis da API após recarregar e abrir novas sessões. |
| PI-API-001 | Um desenvolvedor segue o quickstart local, encontra exemplos de requisição, resposta e erro e reproduz a resposta documentada com um exemplo fixo. O playground identifica entradas e resultados como simulados e devolve respostas determinísticas de fixtures. Conteúdo fornecido pelo visitante é tratado como texto. A documentação identifica o portal como local e o contrato de execução pública externa como futuro. |
| PI-ARENA-001 | A navegação do piloto alcança a Arena, inclusive via fallback se necessário. A regressão local confirma que `COMPETITIVE_EXECUTION_ENABLED=false` e `RANKED_MATCHMAKING_ENABLED=false` mantêm fechados o judge competitivo autoritativo e o ranked, e que partidas privadas continuam sem alteração de rating. |
| PI-SEC-001 | Em sessões distintas de dois tenants sintéticos, o servidor nega leitura e alteração cruzadas, inclusive por ID conhecido. Testes também confirmam a recusa a usuários sem sessão, aluno sem matrícula, candidato sem opt-in e revisor sem permissão. Resultados pendentes de publicação ficam restritos aos revisores autorizados. |

## Segurança e privacidade

- Autorize no servidor cada leitura e escrita por identidade, vínculo, papel e recurso do tenant. Derive o escopo dos vínculos verificados no servidor. Aplique os controles em cada incremento que introduzir operações, incluindo consultas e publicação de resultados.
- Use só identificadores de teste, vínculos, conteúdo da atividade/avaliação, opt-in, submissão e resultado necessários ao roteiro. Mantenha o opt-in revogável e restrito à avaliação. Verifique o opt-in vigente antes de aceitar envios. Restrinja o acesso aos registros e descarte os dados de teste gerados ao fim do piloto. Exclua dados pessoais reais e conteúdo de submissões dos logs.
- Professor e revisor publicam resultados manualmente. Menores, operação institucional real, seleção ou contratação real, contratação automatizada, execução arbitrária, implantação/cutover de produção e serviços pagos ficam bloqueados. O playground usa fixtures locais, sem encaminhar conteúdo a backend de execução ou fornecedor. Os gates jurídicos, de privacidade e de abertura a menores do [roadmap](15_ROADMAP.md) e dos briefs continuam aplicáveis a futuras ampliações.

## Sequência até 18/12/2026

| Janela | Incremento e ponto de verificação |
|---|---|
| 07–09/12 | Frontend paralelo e limitado em `apps/web-vite`. Validar build local, navegação para as três prioridades e acesso à Arena, com `apps/web` disponível como fallback. |
| 10–12/12 | Education no monólito existente. Fechar e verificar o fluxo persistido de turma até resultado do aluno. |
| 13–15/12 | Talent no monólito existente. Fechar e verificar o fluxo persistido de avaliação e opt-in até resultado com revisão humana. |
| 16/12 | Entregar quickstart, exemplos e playground local simulado. |
| 17–18/12 | Consolidar testes de autenticação, permissões e isolamento, acessibilidade e regressões dos dois frontends e da Arena. Registrar evidências e pendências para a entrega. |

## Estado na aprovação do recorte

| Estado | Capacidade |
|---|---|
| Implementado | Frontend Next.js, núcleo existente da Arena com gates e documentação OpenAPI da API atual. |
| Demo | `/schools` em Next.js permite explorar turmas e rascunhos em memória. Veja o [registro da demonstração](27_ESCOLAS_FRONTEND_2026_12_04.md). |
| Pendente | `apps/web-vite`, jornadas persistidas de Education e Talent, portal com quickstart/playground simulado e evidências de aceite do PI. |
| Bloqueado | Menores, dados pessoais reais, operação institucional ou de contratação real, contratação automatizada, execução arbitrária, API pública externa de execução, serviços pagos, produção/cutover e abertura dos gates de judge/ranked. |

## Testes e evidências

- Rode os checks locais aplicáveis de build, lint, tipos e testes conforme o [README](../README.md) e a [estratégia de testes](14_TESTING_STRATEGY.md). Vincule as evidências aos IDs `PI-*` e registre comandos, resultados e lacunas.
- Teste migrations em banco PostgreSQL local descartável, em banco vazio e em upgrade da versão anterior. Cubra transições, idempotência quando aplicável, contratos HTTP e negações por perfil/recurso/tenant, incluindo revogação do opt-in.
- Faça E2E dos fluxos Education e Talent com sessões separadas, recarga e leitura via API. Verifique respostas fixas e ausência de execução no playground. Teste teclado, foco, contraste, reduced motion e estados de carregamento, vazio, erro e offline nas jornadas principais. Confira o fallback e a regressão da Arena com flags fechadas.
- Considere o recorte entregue quando os critérios de aceite tiverem evidência local. Um fluxo apenas demonstrativo permanece pendente como jornada funcional.
