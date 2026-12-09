# 60 — Usabilidade e maturidade de Standard/Education

Rodada de 09/12/2026, baseada em 9306cda. Escopo: RF-PROBLEM-002,
RF-PRACTICE-003, RF-EDITOR-001 e PI-EDU-001/PI-SEC-001. Sem schema,
contrato, dependência, infraestrutura ou expansão competitiva.

## Baseline verificado e auditoria

Antes de editar a interface: 36 testes frontend PASS; smoke unificado e produto
Education demonstrativo PASS; inspeção real somente de leitura TEACHER/STUDENT
PASS, incluindo cinco larguras, contexto e falhas de transporte. Capturas de home,
catálogo, workspace, professor, aluno, autoria de exercício/projeto e revisão foram
produzidas em `output/playwright/maturity/before*` e inspecionadas visualmente.
A afirmação anterior de aceite completo continua histórica; a nova rodada real
com escrita é registrada separadamente abaixo.

| Gravidade / esforço | Evidência no baseline | Decisão da rodada |
| --- | --- | --- |
| Alta / médio | Home/atividade ordenam só por prazo: uma entrega revisada pode preceder trabalho por enviar (`home-data.js`, `education-student.jsx`) | Ordenar por estado real e prazo; filtros e próximo passo contextual |
| Alta / baixo | Publicar fica desabilitado sem explicar que é necessário salvar; revisão privada não tem orientação persistente (`education-review.jsx`) | Texto explícito privado → salvar → publicar e confirmação de visibilidade |
| Média / baixo | Dois links “Início” no shell e instituição (`education-shell.jsx`) | Contexto institucional passa a “Visão da turma” |
| Média / baixo | No mobile, avisos repetidos e headline grande empurram o conteúdo (`standard*.jsx`, `app-shell.css`) | Avisos concisos e escala de título/espaçamento mais contida |
| Média / médio | Markdown do problema aparece como texto cru (`standard.jsx`) | Subconjunto seguro de títulos/listas/código/ênfase, sem HTML ou URLs executáveis |
| Média / baixo | Critérios reutilizáveis aparecem antes da tarefa principal; obrigatoriedade pouco clara e ações no fim de formulário longo (`education-assignment.jsx`) | Opção avançada recolhida, campos obrigatórios indicados e ações em linha própria e campos com rolagem interna |
| Média / baixo | IDs longos dominam listas de revisão e matrícula, pois API não fornece nomes (`education-classroom.jsx`) | Identificador curto; completo sob solicitação na lista e nome acessível no botão |
| Média / baixo | Mensagens visíveis falam de API, STUDENT e frontend original | Mensagens de serviço, aluno e perfil; corrigido título “In?cio” |
| Baixa / futuro | Nome real do aluno e total agregado de revisões não estão disponíveis nos contratos atuais | Não inventar nomes/contagens; não consultar Auth para enriquecer identidade |

A auditoria prioriza tarefas e clareza sobre uma reformulação total. Não introduz
notificação “não lida”, progresso/competência, conclusão Standard ou revisão pendente
inferida. As contagens visíveis vêm das atividades recebidas da turma em escopo.

## Direção visual e implementação

Canvas #0a0a0a, carvão #151515/#202020, vermelho #b11226 e texto #f1f1ef,
Switzer local e SVG original preservados. Hierarquia: retomada pessoal e trabalho
da turma primeiro; listas legíveis e ações com verbos; sem grade de métricas,
gradiente ou decoração. O plano foi confrontado com a identidade existente antes
de implementar e manteve seus componentes, em vez de introduzir biblioteca/template.

- Home escolhe a próxima atividade por estado e prazo; exibe rascunhos e mantém
  erros parciais separados, sem transformar indisponibilidade em zero.
- Catálogo ganha sinalização discreta de dificuldade e ação Abrir/Retomar explícita.
- Enunciado formata um subconjunto de Markdown como elementos React seguros.
  Código permanece texto; não há parser HTML, execução ou dependência nova.
- Aluno filtra Para entregar/Enviadas/Com feedback; prazos encerrados são indicados
  somente para trabalho não enviado. Foco vai ao título ao abrir uma atividade.
- Demonstração usa as mesmas prioridades de apresentação, conservando sua separação.
- Professor vê orientação de acordo com a seção; autoria explica rascunho/publicação,
  campos obrigatórios e opções de reaproveitamento. Nenhum payload foi alterado.
- Revisão preserva proteção de texto pendente e regras de publicação. Identificadores
  continuam sendo usados para autorização; apenas a apresentação ficou compacta.
- Reutilizados tokens e transições existentes; não adicionada animação de navegação
  frequente. Reduced motion permanece obrigatório.

Memória Obsidian-compatible: `knowledge/Home.md`, sem plugin ou arquivos de credencial.
AGENTS foi preservado e recebeu leitura do índice, carga seletiva e manutenção de
fatos/evidências. As skills Obsidian não foram encontradas e não foram instaladas.

Skills efetivamente consultadas/aplicadas: frontend-design, ui-ux-pro-max (busca de
campos obrigatórios e feedback de formulário; primeiro resultado de disclosure era
impreciso e foi refinado), web-design-guidelines (snapshot local), React best
practices e Playwright. Animate foi consultada para o gate de frequência: a opção
foi manter feedback estático/transições já existentes, sem animação de teclado.
Não se fez refatoração de API de componentes que justificasse composition-patterns,
nem auditoria global de animações que justificasse improve-animations.

## Validação da rodada

| Verificação executada | Resultado e escopo |
| --- | --- |
| `pnpm --filter @devleague/web-vite test` | **41 PASS**, baseline 36 + cinco testes de prioridade/prazo e formatação segura |
| `pnpm exec eslint apps/web-vite/src --max-warnings=0` | **PASS**; scripts ignorados pela configuração foram verificados com `node --check` |
| `pnpm --filter @devleague/web-vite build` | **PASS**, 13,04 s; aviso já conhecido de chunks Monaco >500 kB |
| `unified-product-smoke.mjs` | **PASS**: primeiro acesso demonstrativo, home → catálogo → salvar → retomar → refresh, navegação compartilhada, menu/Escape/foco/reduced motion; 1440/1024/768/390/320 sem overflow |
| `standard-browser-smoke.mjs` | **PASS** demonstrativo: busca/filtros/vazio, rascunho, refresh, navegação pendente, Monaco/fallback e armazenamento indisponível/corrompido |
| `monaco-input-smoke.mjs` | **PASS**: dez sequências de teclado real, 1440/390, código exato antes/depois de refresh |
| Education produto demonstrativo | **PASS**: autoria de exercício e projeto, turma, rubrica, submissão, revisão privada/publicada, refresh, teclado, reduced motion, 1440/768/320 |
| `pi-education-contract-smoke.mjs` | **PASS** TEACHER/STUDENT e filtros de aluno; HTTP **simulado**, teste de apresentação/contrato, não aceite hospedado |
| `maturity-browser-smoke.mjs` | **PASS**: obrigatoriedade/foco, opção avançada recolhida, rodapé não encobre campo focado a 320 px, cancelamento de navegação conserva feedback, reduced motion |
| `unified-connected-smoke.mjs` com arquivo privado existente | **PASS real**: login dos dois perfis, Standard salvar/refresh/retomada; turma sintética e matrícula autorizada, exercício/rubrica/publicação; aluno Monaco/draft/envio; feedback privado invisível ao aluno → salvar/publicar → nota 8,5/10 após refresh; 404 de permissão e 401 sem sessão; logout/login |
| `unified-connected-inspection.mjs` | **PASS real**: rota direta de revisão/feedback e contexto dos dois papéis nas cinco larguras; abort de transporte institucional com retry e save offline preservando texto; sem resposta HTTP fabricada |

Os testes reais usam o frontend local e os serviços existentes Render/Supabase de
desenvolvimento. Foram criados somente dados sintéticos de exercício/turma via UI e
API autorizadas; sem SQL, schema, usuário Auth, configuração ou migração. Projeto
completo foi reexecutado nesta rodada em demonstração; a evidência hospedada de
projeto é a rodada histórica do documento 55. Isolamento Standard entre contas e
conflito concorrente completo também permanecem no aceite 55; esta rodada verificou
seu estado de código preservado e não repete esse aceite integral.

Falhas intermediárias corrigidas: referência de prioridade na demonstração, seletor
ambíguo de dois anúncios de carregamento (removida redundância), seletor antigo de
ID completo (agora identificação compacta com valor completo acessível), nome
acessível de feedback após edição e rodapé que cobria campo no mobile. A solução
final reserva uma linha de ações e rolagem interna, em vez de sobrepor campos.
Uma chamada de lint incluindo scripts ignorados falhou por warnings de arquivo
ignorado; frontend lint e sintaxe dos scripts foram executados separadamente.
Não foram executados lint/testes globais do backend nesta rodada de frontend.

Relatórios sem credenciais: [verification.json](assets/maturity/verification.json).
Capturas completas permanecem localmente em `output/playwright/maturity/` e
`output/playwright/unified/`. Comparações selecionadas:

| Antes | Depois | Mudança observável |
| --- | --- | --- |
| [Home](assets/maturity/home-before.png) | [Home](assets/maturity/home-after.png) | Hierarquia mais contida; próximo trabalho por estado real |
| [Catálogo 390](assets/maturity/catalog-before-390.png) | [Catálogo 390](assets/maturity/catalog-after-390.png) | Aviso conciso, dificuldade legível e ação explícita |
| [Autoria](assets/maturity/author-before.png) | [Autoria](assets/maturity/author-after.png) | Orientação de rascunho e obrigatoriedade, conteúdo por etapa |
| — | [Autoria 320](assets/maturity/author-after-320.png), [feedback privado](assets/maturity/private-feedback-after.png) | Campo focado livre e regra de visibilidade explícita |

## Limites e prontidão

Pronto para ensaio acadêmico em Chromium com os perfis sintéticos e o roteiro 59.
A demonstração continua explicitamente separada do conectado. Aquecer o Render Free
antes da aula; cold start/rede podem atrasar chamadas. Não há judge, conclusão
Standard, fila offline durável ou merge automático. Pendência de texto vive na
sessão: salvar antes de fechar/recarregar. Home representa a primeira turma, não um
agregado institucional. Sem testes Safari/Firefox, leitor de tela ou acessibilidade
certificada. Contraste/teclado/foco/responsividade foram inspecionados, sem declarar
conformidade completa WCAG.

Preview e commit publicados serão registrados após a verificação da implantação.
