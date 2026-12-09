# 55 — Standard: aceite autenticado hospedado

09/12/2026. **Standard PASS; regressão Education professor/aluno PASS.**
Resolve o bloqueio do [documento 54](54_STANDARD_HOSTED_RECOVERY.md).
As duas contas foram criadas e confirmadas individualmente pelo proprietário.
Os quatro valores privados foram lidos do arquivo local 0600; não foram impressos,
comitados nem copiados para fixtures. O preflight autenticou ambas com HTTP 200 e
encerrou suas sessões de teste com 204.

## Alvo e método

Frontend protegido existente:
https://dev-league-i6iho5qe7-otavio-moury-s-projects.vercel.app/dashboard

É o deployment dpl_2QL9qpzfov9TFopYVegQHcE9Nf1s do documento 53. API existente:
https://devleague-api-pilot.onrender.com. Supabase DEVELOPMENT:
`pfyhseakxuhbcskauuii`. Nenhum deploy/configuração de hosting foi alterado.
Os checks públicos de saúde/proteção já aprovados em 54 não foram repetidos.

Sessões Supabase reais por login na interface, chamadas ao backend NestJS e
persistência PostgreSQL hospedados. OIDC temporário da CLI somente no host exato
Vercel; sem link secreto de compartilhamento, emissor sintético ou resposta HTTP
fabricada. As rotas de browser apenas encaminham requisições com o header de
acesso ao Preview. Contextos não são exportados; relatórios não contêm tokens.

## Standard

- Perfil criado por `/users/bootstrap` a partir da interface existente, declaração
  18+ e aceites atuais concluídos pelos formulários suportados para ambas as contas.
- Catálogo autenticado retornou **quatro desafios publicados**, com detalhe atual
  e exemplos públicos. Os seis exemplos da demonstração continuam separados.
- Rascunho JavaScript salvo pela UI e conferido pela API com source exato.
- Mesmo source restaurado após refresh e logout/login em Chromium.
- Novo login em processo/contexto **Firefox independente** restaurou o rascunho
  gravado por Chromium; sem transferência de storage/session entre navegadores.
- A segunda conta salvou outro texto na mesma versão/linguagem. Seu save não
  alterou o da primeira conta. Lista de metadados não retorna source.
- Duas sessões da mesma conta causaram **409 real** ao salvar revisão obsoleta.
  O texto local permaneceu no editor. Cancelar recarga preservou-o; confirmar
  recarga recuperou a versão vencedora. Não houve sobrescrita silenciosa.
- Rede offline real no contexto: save falhou conservando texto; retry explícito
  salvou e refresh recuperou o conteúdo.
- Cancelar saída com edição pendente preservou o editor na interface publicada.
  O dashboard retomou o último rascunho real.
- Zero pageerrors em Chromium/Firefox. Nenhum código foi executado ou avaliado.

O relatório Standard foi fechado antes do provisionamento Education e registra
roles vazios naquele instante. Isso é evidência cronológica, não bloqueio atual.
O relatório Education posterior é o resultado final dessa regressão.

## Education e provisionamento autorizado

A criação de usuários Auth não criou vínculos institucionais. Após confirmação
explícita do proprietário, foram verificados IDs internos, usernames, status ACTIVE
e confirmação Auth, sem expor e-mails. Executou-se **uma transação** que adicionou:

- Organização sintética `3f1daf2e-ccad-40ea-aac7-89605742ba09`, nome
  “Standard acceptance — adultos sintéticos — 09/12/2026”.
- Um vínculo TEACHER para `std_pilot_teacher_1209`.
- Um vínculo STUDENT para `std_pilot_student_1209`.

A transação revisada usa advisory lock, timeouts, conferência de identidade/nome,
INSERT ON CONFLICT DO NOTHING e validação final de exatamente dois papéis. Não
atualiza registros existentes; recusa nomes/identificadores divergentes e papéis
incompatíveis. Sua cópia exata fica no output local ignorado
`standard-real-hosted/education-memberships-proposed.sql`. Não é migration.
Não se reaplicou o provisionamento para testar repetição no banco compartilhado.

A regressão em sessões independentes confirmou:

- Professor cria turma; matricula somente o aluno autorizado.
- Criação/publicação de exercício e projeto, rubrica e marco pela interface.
- Aluno abre Monaco, salva rascunho e o recupera após refresh.
- Progresso de marco e referência de repositório persistem após refresh; aluno
  entrega exercício e projeto. Repositório é referência textual, não foi executado.
- Professor salva revisão privada, ausente para o aluno, depois publica feedback
  e avaliação manual **8,5/10**. Essa nota pertence a Education.
- Novo login de professor/aluno preserva notas e feedback dos dois trabalhos.
- Aluno sem matrícula não lê a turma isolada; aluno não cria turma nem consulta
  a fila de entregas. Três respostas **404 esperadas** nos testes negativos.
- Aluno em 320/768/1440 sem overflow; zero pageerrors. Capturas inspecionadas.

Apenas dados sintéticos foram criados na organização dedicada: turma de jornada,
turma de isolamento, dois trabalhos, duas entregas e respectivos feedbacks.
As duas contas são o único alvo do provisionamento administrativo. Auth não foi
modificado pela sessão, além de login/logout pelos fluxos normais.

Conferência posterior por leitura administrativa: 5 usuários Auth, 3 organizações,
exatamente 1 organização dedicada e 2 vínculos nela. Excluindo essa organização,
permanecem 2 organizações, 4 turmas, 6 atividades, 6 entregas e 6 feedbacks — os
valores anteriores. Há dois rascunhos Standard privados. Contagens não são uma
comparação integral de conteúdo; a transação só contém inserts no escopo autorizado.

## Reprodução

Com o arquivo privado existente e CLI Vercel autenticada, na branch de desenvolvimento:

```sh
HOSTED_ACCOUNTS_FILE=/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env \
  npx vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/standard-real-hosted-smoke.mjs

HOSTED_ACCOUNTS_FILE=/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env \
  npx vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/education-real-hosted-standard-smoke.mjs
```

São smokes opt-in que escrevem rascunhos/dados sintéticos. O script Education não
concede permissões e não acessa o banco diretamente; exige os vínculos aprovados.
Repetição reutiliza a turma principal e acrescenta novas atividades/isolamento.
Não executar contra produção nem trocar o host fixado sem nova inspeção.
Os scripts antigos de fixture/admin local não foram executados no alvo hospedado.

Relatórios sanitizados e capturas representativas:
`docs/assets/standard-hosted-acceptance/`. A barra magenta nas capturas Standard
é a máscara de privacidade aplicada ao identificador da conta, não parte da UI.
Os scripts passaram `node --check` e ESLint recomendado JS/Node/browser explícito.
As credenciais foram verificadas contra o diff antes do commit.

## Limites e continuação

O aceite cobre a implementação já publicada, com rascunhos de uma versão atual
em JavaScript e duas contas adultas sintéticas. Não comprova histórico/migração de
versões, avaliação de código, auto-merge de conflitos ou uso com menores. Não se
alterou confirmação global, senha, schema, backend, gate competitivo, plano ou
configuração de hosting. Main e tag Education foram preservados.

A etapa seguinte de frontend foi liberada por este aceite e está documentada em
[56 — refinamentos de prática](56_STANDARD_PRACTICE_REFINEMENTS.md). Sua validação
local contra a API real não significa que o novo frontend esteja implantado.
