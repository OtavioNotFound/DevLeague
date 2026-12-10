# Decisões

## Checkpoint 68 — decisão vigente

Preservar visual 66/67 aprovado; prioridade imediata é ensaio em máquina com hora correta e fallback demo explícito. Não criar features nem ampliar Arena/Comunidade conectadas. [Estado e limitações atuais](../docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md); [roteiro](../docs/69_PRESENTATION_DEMO_DATA.md).

## Aceitas / verificadas

- ADR-011 autoriza frontend paralelo incremental em React/JavaScript/Vite; backend preservado.
- Standard e Education compartilham sessão e marca; a exigência de shell/home iguais foi substituída pela decisão da rodada 62. Autorização continua no servidor.
- Dados demonstrativos ficam separados dos dados da conta.
- Salvar rascunho não indica conclusão; nota de Education é avaliação humana.
- Nenhum schema, contrato ou infraestrutura é alterado pela rodada de usabilidade.

- Rodada 60: priorizar trabalho por enviar/rascunho antes de entregas antigas; somente estados recebidos do servidor.
- Critérios reutilizáveis ficam recolhidos; autoria tem ações separadas dos campos roláveis para não encobrir foco.
- Revisão explica privado → salvar → publicar; Standard nunca chama rascunho de conclusão.
- Subconjunto Markdown seguro renderiza texto com React, sem interpretar HTML e sem nova dependência.

## Site público e acesso — rodada 61

- Preservar a landing original e sua marca; focar em Prática e Education, com páginas públicas e exemplos ilustrativos identificados.
- Navegação pessoal Início / Prática / Education; dashboard antigo preservado como resumo compatível.
- Sessão compartilhada durável por origem; migrar o Auth anterior sem copiar rascunhos nem reviver login após sair. Em computador compartilhado, encerrar sessão.
- Demonstração entra pelo site/menu secundário; manter apenas indicador compacto e limitações nas ações de salvar/enviar.
- Instituição sob demanda, turma visível; jamais renomear dados para melhorar apresentação.

## Correção de direção — rodada 62 (decisão explícita do usuário)

Standard e Education terão composições e navegações próprias. Não misturar administração de turmas e prática individual como metades equivalentes da home. Manter conta/sessão, tokens, marca e primitivas; permitir fronteiras de apresentação por produto. `/home` e `/dashboard` passam a hub Standard; retorno explícito a Education continua respeitado. O switcher é discreto, sem tela obrigatória de seleção. Esta decisão substitui o dashboard unificado de 58–61. [Plano/evidências](../docs/62_DISTINCT_PRODUCT_WORKSPACES.md).

## Propostas

Testar com primeiros usuários e tecnologia assistiva antes de ampliar o escopo. Veja [[Backlog]].

Fontes: [16 — ADRs](../docs/16_DECISOES_ARQUITETURAIS.md), [58](../docs/58_UNIFIED_PRODUCT_PRESENTATION.md).

Veja [[Rules]], [[Product Design]] e [[Backlog]].

## Correção explícita — rodada 63

Biblioteca densa substitui hub e grade de desafios da rodada 62. Coleções são entradas por temas reais; não são trilhas. Conta/sessão e workspaces distintos permanecem. [Documento 63](../docs/63_STANDARD_LIBRARY_COLLECTIONS.md) é a direção de apresentação vigente.

## Direção explícita — rodada 64

Standard tem Início compacto e navegação Praticar/Arena/Comunidade; `/practice` e Coleções preservam o design 63. `/dashboard` mantém Biblioteca; links antigos de `/home` com filtros são direcionados à prática. Perfil reutiliza `GET /me`, sem e-mail público ou métricas novas. Arena e comunidade social são **demonstrações identificadas** porque o piloto não expõe competição nem contratos sociais. Não ligar gates, criar judge ou migrar banco remoto para a apresentação. [Inventário e evidências](../docs/64_STANDARD_PILLARS.md).
