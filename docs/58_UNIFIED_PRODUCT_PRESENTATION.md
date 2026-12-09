# 58 — DevLeague: experiência unificada e apresentação de 11/12

09/12/2026. Incremento de frontend autorizado para a primeira apresentação em
**11/12/2026**. Entrega acadêmica completa permanece em **18/12/2026**.
Continua o handoff 57, na branch `feat/standard-practice`.

## Decisão e diagnóstico

Escopo: ADR-011, RF-EDITOR-001, RF-PROBLEM-001/002/003, RF-PRACTICE-003,
PI-EDU-001 e preservação de PI-SEC-001. O pedido desta sessão autoriza a composição
de Standard e Education, sem ampliar Talent, Platform API ou Arena.

A inspeção de código e navegador encontrou três níveis sobrepostos de navegação,
conta em posições diferentes e troca de área que reiniciava a prévia Education.
As capturas anteriores registram esse estado. Monaco foi ativado diretamente no
Chrome antes da mudança; não se assumiu que o fallback comprovasse sua ativação.

Decisões implementadas:

- Um `ApplicationShell` para início, Standard, catálogo, workspace e Education.
  Barra lateral compartilhada no desktop; menu de expansão no mobile, com Escape
  e retorno de foco. Breadcrumb, ambiente e conta ocupam as mesmas posições.
- A navegação contextual do Education usa um portal no mesmo shell. Seus itens
  continuam sendo fornecidos pelo controlador de professor/aluno existente, de
  acordo com o vínculo retornado pela API. Organização e turma são controles de
  contexto no conteúdo, sem uma segunda barra lateral de produto.
- Uma assinatura de sessão Supabase compartilhada por meio de `SessionProvider`.
  A API continua decidindo autorização, matrícula, elegibilidade e tenant.
  Estado de sessão do navegador nunca é usado como autorização de servidor.
- `/home` reúne rascunhos pessoais e próximos passos da turma. Metadados de drafts
  são relacionados somente à versão atual do catálogo. Dados institucionais vêm
  dos endpoints existentes, com escopo da primeira turma autorizada e indicação
  desse limite. Sem endpoint agregado de revisões, o professor recebe um atalho
  para a fila por atividade; a home não dispara uma consulta por atividade para
  inventar um total. Falhas são mostradas como indisponibilidade, nunca como zero.
- Não existe API de histórico de acesso, conclusão ou competência. Esses dados
  não são inventados. Salvar um rascunho continua sem executar ou concluir desafio.
- A demonstração Education conserva seus dados em um contexto React ao trocar de
  área dentro da página. É memória da sessão, reiniciada no refresh. Rascunhos
  demonstrativos Standard continuam no repositório local já existente. Nenhum
  dado demonstrativo é importado para conta, turma ou submissão conectada.
- Formulários de autoria, trabalho do aluno e revisão recebem proteção de saída.
  Confirmação de save acompanha o resultado do handler existente; texto digitado
  durante uma gravação não é reconhecido como salvo por uma resposta anterior.
- No Education conectado, matrícula fica na visão da turma; o aluno abre uma
  atividade em uma tela de trabalho com retorno explícito à lista. Contexto de
  organização/turma/atividade vai ao URL e é retomado na troca entre áreas.
- Monaco sincroniza valores controlados antes do próximo paint, sem interpretar
  uma atualização externa como nova digitação. O destaque opcional de ocorrências
  foi desativado: o WordHighlighter da versão 0.55.1 rejeitava uma promessa cancelada
  ao descartar o editor durante a troca para textarea. Cores de sintaxe, teclado,
  edição e fallback permanecem; nenhuma exceção global é ocultada.
- Save offline é distinguido de sessão expirada antes de solicitar um token;
  a falha conserva texto e apresenta as ações de recuperação existentes.
- Identidade preservada: #0a0a0a, carvão, #b11226, Switzer local e SVG original.
  Composição com separadores e listas, sem biblioteca de UI, gráficos ou métricas
  ornamentais. Movimento reduzido desativa as transições da aplicação.

Backend, contratos, schema, migrations, dependências, planos, proxy Render e
configuração Supabase foram preservados. `main` e os tags Education/Standard
permanecem intactos. Next.js não participa desta implementação.

## Ferramentas e referências

Skill `vercel:react-best-practices` lida e aplicada ao contexto React/Vite:
efeitos com limpeza, carregamento paralelo independente, componentes compartilhados
e assinatura somente do estado necessário. Skill Supabase consultada para sessão
e proteção de credenciais; changelog e documentação de onAuthStateChange conferidos.
Skills de deploy/proteção Vercel e verificação já lidas nesta conversa são usadas
na publicação e inspeção do Preview.

frontend-design, ui-ux-pro-max, web-design-guidelines, vercel-composition-patterns,
animate, improve-animations, playwright e webapp-testing não foram encontrados nos
catálogos/diretórios pesquisados. Não foram instalados pacotes para substituí-los.
Playwright e Chrome já instalados foram utilizados diretamente.

Referências consultadas, sem copiar interface ou código:

- https://vercel.com/design/guidelines — foco, alvos de toque, estado no URL,
  mensagens e movimento reduzido.
- https://supabase.com/docs/reference/javascript/auth-onauthstatechange — callback
  síncrono de sessão e cancelamento da assinatura.
- https://supabase.com/changelog.md — mudanças relevantes de Auth verificadas.
- https://github.com/microsoft/monaco-editor/issues/4859 — cancelamento ao descartar
  o editor; a investigação local confirmou o stack Delayer/WordHighlighter.

## Verificação e evidências

As capturas em `docs/assets/unified/` são de demonstração explícita, com dados
fictícios. Capturas completas e relatórios detalhados ficam em
`output/playwright/unified/`, ignorado pelo Git. Não contêm storage de autenticação.

| Checagem | Estado nesta entrega |
| --- | --- |
| Baseline real em Chrome | 22 capturas; Monaco ativado; zero pageerrors |
| Testes unitários Vite | 36 PASS, zero skips; cinco casos novos da home |
| Standard browser smoke | PASS: busca, filtros, save/refresh, Monaco real, fallback, teclado, storage indisponível, modos separados |
| Education product smoke | PASS: turma, exercício e projeto, rubrica, submissão, revisão privada e publicada, diálogo e teclado |
| Unified product smoke | PASS: navegação entre áreas, retomada pela home, memória Education, papéis demonstrativos, conta e reduced motion |
| Monaco input smoke | PASS: dez sequências rápidas reais de teclado, 1440/390, texto exato no fallback e após save/refresh, zero pageerrors |
| Education contract smoke | PASS professor/aluno, HTTP sintético explícito; verifica apresentação, não servidor |
| Responsividade | 1440/1024/768/390/320, home/catálogo/workspace/professor/aluno sem overflow; capturas inspecionadas |
| Build Vite | PASS; aviso conhecido de chunks Monaco >500 kB |
| Sessões reais | Preflight professor/aluno PASS, papéis TEACHER/STUDENT confirmados pela API |
| Jornada conectada completa | PASS: duas contas reais, Standard, turma/matrícula, autoria, rubrica, draft/submissão, feedback privado/publicado, 404/401 e logout/login |
| Inspeção conectada final | PASS professor/aluno nos cinco tamanhos; contexto da turma/atividade preservado; falha parcial na home com retry e save offline conservando texto |
| Lint frontend e scripts da entrega | PASS, zero erros; configuração recomendada JS/Node/browser explícita nos smokes |
| Lint global | FAIL: 3188 erros no ambiente sem dependências de backend/artefatos de packages instalados; não é um gate aprovado |

Falhas intermediárias registradas: o smoke antigo procurava o link removido
“Visão geral”; passou a usar a navegação compartilhada real. A transição Standard
→ Education agora conserva o modo demonstrativo, e o teste foi atualizado para
conferir essa decisão antes da troca explícita de modo. Uma checagem de turma
encontrou primeiro um option oculto; foi delimitada ao heading visível. O status
antigo de save do aluno passou a ser limpo ao enviar a solução. Uma rodada durante
edição concorrente/HMR apresentou texto Monaco inesperado; a rodada estável seguinte
passou. Não se atribui causa definitiva a essa falha intermediária.

As rodadas conectadas intermediárias incluíram timeout de transporte, espera do
editor, seletores ambíguos de organização e matrícula e um payload inválido no
teste negativo (400 antes da autorização). Os selects receberam nomes acessíveis
explícitos; o teste de negação passou a usar payload válido e retornou 404 real.
Uma regra CSS que ocultava o último botão passou a esconder Atualizar dados após
a remoção do logout duplicado; foi removida. O smoke final passou integralmente.

As primeiras provas de digitação rápida no Monaco voltaram a falhar sem edição
concorrente, portanto HMR não explica todas as falhas intermediárias. A sincronização
controlada foi corrigida e o cancelamento de WordHighlighter foi identificado pelo
stack real. Os dez casos rápidos e os smokes completos passaram após a correção,
sem atrasar artificialmente o teclado ou filtrar pageerrors.

A validação real usa o Vite local e os serviços existentes Render/Supabase de
desenvolvimento, com contas adultas sintéticas previamente autorizadas no `.env`.
Foram criados dados de teste dedicados, sem chave administrativa ou acesso direto
ao banco: uma turma principal reutilizada nas tentativas, exercícios, entregas e
feedbacks manuais; turma sem matrícula para os negativos. Nenhum dado preexistente
foi removido. A prova de projeto é demonstrativa nesta entrega; o projeto conectado
do aceite 55 não foi recontado como nova execução.

O workspace raiz não contém `apps/api/node_modules/@nestjs/common` ou artefatos
`packages/application/dist` e `packages/contracts/dist`. O lint global apontou
importações/tipos não resolvidos principalmente fora do diff. Não foram alterados
backend ou regras de lint para mascarar essa lacuna; o lint do frontend passou.

Inspeção conectada final somente por leitura: ambas as funções passaram nos cinco
tamanhos, com capturas locais. Foi abortado deliberadamente apenas o transporte
de workspace institucional para confirmar falha parcial/retry sem fixtures.
Offline real no contexto conservou o texto; uma recarga explicitamente confirmada
restaurou o rascunho remoto anterior, sem gravação de teste nessa conferência.

Capturas representativas da demonstração:

| Antes | Depois |
| --- | --- |
| [Standard desktop](assets/unified/before-standard-1440.png) | [Início unificado desktop](assets/unified/after-home-1440.png) |
| [Professor desktop](assets/unified/before-teacher-1440.png) | [Education na navegação comum](assets/unified/after-teacher-1440.png) |
| [Aluno mobile](assets/unified/before-student-390.png) | [Aluno mobile unificado](assets/unified/after-student-390.png) |

[Início mobile](assets/unified/after-home-390.png) ·
[Monaco ativado](assets/unified/after-monaco-1440.png).
Relatórios sanitizados estão no mesmo diretório; os relatórios com modo real e
modo demonstrativo permanecem separados.

## Limites

- Sem execução de código, correção automática, conclusão, streak ou ranking.
- A home mostra uma turma por vez; Education mantém a troca entre vínculos reais.
  A API lista alunos por ID; nomes não são inferidos consultando o provedor Auth.
- Não há fila offline, backup durável de texto conectado ainda não salvo, merge
  automático ou histórico de versões. Preserve as confirmações de descarte.
- A prévia Education reinicia ao atualizar. A demonstração é um fallback de uso,
  não uma prova de autenticação, isolamento ou persistência hospedada.
- Safari e leitor de tela não foram executados. Integrações descartáveis PostgreSQL
  e Redis não foram executadas nesta sessão; backend não foi alterado.

## Continuidade

Use o [roteiro de apresentação e handoff](59_PRESENTATION_WALKTHROUGH.md).
O [guia 47](47_CROSS_DEVICE_SETUP.md) continua válido para preservar configuração
e checkouts. Não foi encontrada base Obsidian/knowledge existente nos diretórios
pesquisados; não foi criado um vault ou declarada sincronização inexistente.
