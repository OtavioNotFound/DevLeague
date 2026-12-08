# 50 — Jornada Education hospedada real — 08/12/2026

## Ambiente e contas

Foram criadas duas contas adultas sintéticas dedicadas pelo Supabase Auth Admin
oficial, com confirmação administrativa por usuário e senhas aleatórias de 32 bytes.
A configuração global de confirmação de e-mail foi preservada. Nenhuma conta pessoal
foi alterada. A identificação e as senhas ficam somente no .env ignorado, nos campos
TEST_TEACHER_EMAIL/PASSWORD e TEST_STUDENT_EMAIL/PASSWORD.

SUPABASE_TEST_ADMIN_KEY também fica somente no .env. A chave fornecida na conversa
precisa ser rotacionada após o uso. A senha temporária do PostgreSQL continua sujeita
à rotação coordenada do ambiente local e Render. Nenhuma dessas chaves foi enviada
ao frontend, repositório, captura ou relatório de teste.

O teste usa o Preview Vercel de hosting/render-pilot, o Render Free existente e
Supabase Auth/PostgreSQL reais. O acesso ao Preview protegido foi feito com link
temporário oficial de compartilhamento, salvo em TEST_HOSTED_SHARE_URL no .env.
Não houve interceptação ou substituição de respostas HTTP.

Os perfis e os consentimentos foram concluídos na interface. A organização dedicada
e os vínculos TEACHER/STUDENT foram inseridos pelo operador, conforme documento 32.
Não existe endpoint público que conceda papéis. Esse provisionamento usa transação
aditiva e restringe as contas aos identificadores dos dois usuários de teste.
Matrícula em turma ocorreu pela UI e pela API existente.

## Primeira validação hospedada

No Preview do commit 1ec9e3e passaram

- Login real dos dois usuários, perfil, declaração de adulto e consentimentos.
- Criação de turma pelo professor e matrícula do aluno.
- Criação/publicação de exercício com rubrica e projeto com marco.
- Monaco real, rascunho de exercício recuperado após recarga e entrega.
- Progresso de projeto recuperado após recarga, referência de repositório e entrega.
- Rubrica, comentário por critério, feedback privado oculto para o aluno e publicação.
- Resultado de 8,5/10 para exercício e projeto, visível após novo login.
- Novo login de professor e aluno usando autenticação real Supabase.
- Turma de isolamento existente acessível ao professor e recusada ao aluno sem matrícula.
- Recusa ao aluno de consulta à fila de entregas e de criação de turma, HTTP 404.
- Recusa de acesso sem token ao workspace, HTTP 401.
- Tela do aluno sem overflow em 1440, 768 e 320 px, sem pageerrors.

Dados sintéticos criados permanecem na organização E2E. Não foram apagados registros,
executadas migrations ou alterados schema, políticas de auth e tenant isolation.

## Refinamentos seguintes

- Autoria dos marcos por campos de nome, descrição e prazo local, com até 20 marcos,
  preservando payload, prazos ISO e edição de configurações antigas.
- Inclusão/remoção de marco e critério agora marcam o formulário como alterado,
  ativando a confirmação de descarte já existente.
- Campos da autoria ficam desabilitados durante a gravação, protegendo alterações
  feitas enquanto a solicitação está em andamento.
- Em Correções, o enunciado/configuração fica recolhido, acessível por summary nativo.
  A entrega e a rubrica recebem prioridade. Em Atividades, o conteúdo permanece aberto.

Componentes existentes foram reutilizados. JavaScript/React/Vite e tokens aprovados
foram preservados. Skill React best practices aplicada. As demais skills de design
solicitadas continuam indisponíveis no catálogo desta sessão. Playwright foi usado
pela dependência existente. A skill access-protected-vercel-deployment orientou o
acesso ao Preview. Referências de design continuam as documentadas em 44 e 48.

## Reproduzir

Com os valores privados já preenchidos no .env e Node 24/pnpm 11.16

    pnpm --filter devleague --filter @devleague/web-vite --filter @devleague/persistence... install --frozen-lockfile
    node scripts/pi-real-accounts.mjs
    node scripts/pi-real-education-smoke.mjs

O script de contas reutiliza somente usuários marcados como education-e2e. Se a senha
local estiver ausente, ele interrompe o processo para recuperação oficial da conta.
A jornada real é opt-in, escreve dados sintéticos no projeto de desenvolvimento e
não faz parte dos testes unitários. Cada execução cria atividades/uma turma de
isolamento próprias e mantém os dados anteriores. Não executar em produção.

Para outra máquina, obtenha as credenciais pelo mecanismo seguro de sua escolha ou
recupere as contas pela administração oficial. Não comite o .env nem sessões.
O link de Preview expira e precisa ser renovado pelo conector oficial quando necessário.

## Evidência

output/playwright/education-real/report.json registra resultado e cobertura.
teacher-review.png e student-grade.png são capturas da integração hospedada real.
student-real-1440/768/320.png registra a tela hospedada do aluno.
Os scripts de contrato com HTTP interceptado continuam separados e identificados.
A evidência real não depende deles.

Lint, build, 12 testes unitários e os smokes locais de demonstração/contrato passaram
após os refinamentos. O aviso de chunks grandes do Monaco/bundle permanece.
A validação do novo Preview será registrada após a sincronização deste incremento.

## Resposta inesperada durante recarga

A repetição no Preview 2d0b0f0 recebeu uma resposta HTML durante a carga do perfil.
A interface antiga exibiu SyntaxError de JSON. As consultas seguintes ao mesmo
Preview e Render retornaram JSON normal. A origem da resposta isolada não foi
confirmada. O cliente agora transforma JSON inválido em ApiError, com mensagem
para conferir os dados antes de repetir a ação. Nenhum POST é repetido automaticamente.
O teste de regressão cobre HTML em status 200, 502 e 503 e confirma uma única chamada.
Os campos de descrição de marcos e critérios também foram alinhados ao limite
operacional de 2000 caracteres do contrato.

## Validação do Preview a58c8cb

A jornada completa foi repetida no Preview
https://dev-league-44dp88vu5-otavio-moury-s-projects.vercel.app, com o frontend
refinado e os serviços reais. Resultado PASS. Nenhuma interceptação HTTP.
Além da persistência após recarga, professor e aluno saíram e entraram novamente.
Notas e feedback das duas atividades continuaram disponíveis.
Foram três respostas 404 deliberadas nos testes negativos de autorização, além de
401 sem token. Zero pageerrors. O console registrou os 404 esperados.

A revisão responsiva do professor confirmou ausência de overflow em 1440/768/320.
O teste de cancelamento com Escape encontrou uma interação entre o cancelamento
nativo do dialog e a confirmação de descarte. O tratamento explícito de Escape no
keydown preserva o rascunho quando o usuário cancela o descarte, mantendo o foco no
fluxo. Ao confirmar o descarte, o foco retorna ao botão de criação.
A correção foi aplicada aos diálogos de professor conectado e de demonstração.
O smoke da demonstração cobre as duas escolhas, e a versão conectada foi verificada
localmente com Supabase/Render reais antes da publicação do Preview final.

Teste adicional reproduzível

    node scripts/pi-real-teacher-accessibility.mjs

Esse teste não publica uma atividade. Ele abre um rascunho, inspeciona os campos,
valida responsividade e as escolhas de descarte. TEST_FRONTEND_ORIGIN opcional
permite usar o Vite local com a API hospedada, explicitamente identificado na saída.
O padrão usa exclusivamente o Preview configurado no .env.

## Aceite final do teclado e autoria no Preview

Preview do commit 40c4a39
https://dev-league-mhh058q6r-otavio-moury-s-projects.vercel.app

pi-real-teacher-accessibility.mjs passou usando frontend hospedado e API real.
Confirmados 1440/768/320 px, campos de marco, limite de descrição, animação none
com reduced motion, cancelamento de descarte com Escape mantendo o formulário,
confirmação de descarte e retorno do foco com outline visível.
A jornada de negócio completa permanece aprovada no Preview a58c8cb. A alteração
posterior foi restrita ao tratamento de Escape, validado no Preview 40c4a39.

Capturas representativas sincronizadas

- docs/assets/education/real-teacher-review.png
- docs/assets/education/real-student-grade.png
- docs/assets/education/real-teacher-author-mobile.png
- docs/assets/education/real-teacher-mobile.png
- docs/assets/education/real-student-mobile.png
- docs/assets/education/real-validation-report.json

13 testes unitários passaram, lint e build aprovados. O smoke de demonstração
passou incluindo cancelamento e confirmação de descarte por Escape.
Os avisos de tamanho de bundle/Monaco continuam. Safari, Firefox, leitor de tela,
revisão entre dois alunos reais distintos e convites continuam fora desta evidência.
A jornada real usa exatamente as duas contas dedicadas autorizadas.
A fila de múltiplos alunos segue coberta pelos exemplos e testes de contrato separados.

## Encerramento e marco recuperável

v0.1.0-education-mvp é um tag anotado publicado, apontando para
7456309a04c1b9521c001fb49313e942ea193a8c. Esse commit reúne o frontend Education e
as evidências validadas. A jornada real completa foi verificada no Preview a58c8cb,
e o tratamento de Escape no Preview 40c4a39. 7456309 acrescentou documentação e
capturas ao mesmo código validado. O marco continua um piloto de desenvolvimento.

Na auditoria inicial deste encerramento, hosting/render-pilot local e remoto estavam
em 7456309, com diretório de trabalho limpo e sem commits pendentes. O checkout
anterior em DevLeague estava limpo em 441f01a. Não havia outro worktree do checkout
ativo. O bridge não foi encontrado no destino previsto.

O Preview de 7456309 está READY
https://dev-league-plcufx72s-otavio-moury-s-projects.vercel.app/education

Os commits de handoff atualizam apenas documentação. O endereço estável do Preview
da branch acompanha a revisão mais recente
https://dev-league-web-git-hosting-render-pilot-otavio-moury-s-projects.vercel.app/education

A chave SUPABASE_TEST_ADMIN_KEY foi removida exclusivamente do .env acadêmico.
As senhas das duas contas sintéticas, a configuração pública, os arquivos locais e
as demais variáveis foram preservados. Revogue a chave temporária no Supabase e
rotacione a senha temporária do banco com atualização coordenada do Render/local.
Os procedimentos para continuar em casa estão no documento 47.

Próxima prioridade de produto registrada — DevLeague Standard MVP. Nenhum recurso
desse produto foi implementado durante o encerramento.

## Conferência curta executada no encerramento

O Preview de 6af8f59 ficou READY e foi conferido por Playwright com acesso protegido
oficial, sem interceptação HTTP. /education e a navegação direta com educationView
retornaram 200. Pelo proxy da Vercel, health e readiness PostgreSQL retornaram 200,
e /me sem token retornou 401. Supabase Auth settings retornou 200 com e-mail ativo.
O professor sintético fez login, abriu Atividades e recarregou a página com sucesso.
Zero pageerrors. Esta sessão fez somente essa conferência curta; a jornada completa,
13 testes, lint e build são evidências das sessões de validação registradas acima.

Registro sanitizado e captura foram sincronizados em

- docs/assets/education/handoff-report.json
- docs/assets/education/handoff-preview.png

Bridge remoto acessível, HEAD observado 1cc87e21226f974241b585ad47fadd97cf2098f7.
Sem clone em NERDFUDIDO/devleague-agent-bridge, não havia alterações locais do bridge
a enviar. Nenhuma sessão autônoma foi iniciada.

As contas sintéticas existentes continuam configuradas localmente. A conferência
curta e a jornada real com essas contas dispensam a chave administrativa. O script
de criação/administração de contas só é necessário quando houver provisionamento
novo e credencial administrativa disponível de forma segura.
