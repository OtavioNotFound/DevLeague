# 43 — API conectada ao Supabase de desenvolvimento

08/12/2026. Após a proposta explícita de transferir dados da conta OtavioNotFound,
aceites e vínculo TEACHER para o projeto pfyhseakxuhbcskauuii, o usuário respondeu
“faz oq tu quiser ai”. Essa resposta foi usada como aprovação do escopo concreto;
não autoriza produção, outras contas, apagar origem ou expandir permissões.

A transferência anterior havia sido bloqueada por auto-review e não foi executada.
Após esta aprovação, o inventário mostrou uma turma do próprio professor criada
localmente, sem atividades, matrículas, submissões ou rascunhos. Essa turma vazia
foi incluída para preservar o progresso do usuário. Não houve dados de outros alunos.

Copiados em transação: app_user/profile OtavioNotFound, seu registro técnico
rating_account, consent_record existentes, organização de piloto, membership
TEACHER e a turma. UUIDs e datas originais preservados. Conferida a identidade
contra auth.users remoto, sem consultar e-mail/token. Conflitos de perfil recusam
sobrescrita. Nenhum usuário de Auth foi criado, removido ou alterado. Origem local
preservada integralmente. Arquivo de evidência privado:
state/supabase-development/owner-transfer.json no bridge.

Durante a tentativa inicial, a transferência recusou turmas fora da hipótese de
zero turmas antes de escrever. Um inventário somente leitura foi corrigido após
identificador SQL inválido. A tentativa de pausar o preview antigo não encontrou
processo; verificação posterior confirmou porta 5175 livre. Transferência então
concluiu e o novo preview foi iniciado pelo comando permanente.

O comando npm run pi:dev:supabase, no bridge, agora usa a DATABASE_URL privada
configurada para este projeto e a CA pública apps/api/supabase-ca.crt. TLS verifica
CA e hostname; nenhum rejectUnauthorized=false ou fallback TLS foi usado.
Gates competitivos false; API e Vite em loopback. Segredos continuam em .env ignorado.

## Verificado após a troca

- Processo ativo informa banco Supabase de desenvolvimento com TLS verificado.
- Store real de identidade recupera o mesmo perfil e aceites.
- EducationStore real recupera uma organização TEACHER e uma turma.
- readOwnedClassroom autoriza a própria turma, com zero atividades.
- Via proxy da UI: /education 200; /api/v1/health/ready 200;
  /api/v1/me sem JWT 401 UNAUTHORIZED.
- Não foi lida nem exportada a sessão pessoal do navegador; a jornada autenticada
  pessoal após reload deve ser confirmada pelo usuário. Não se declarou navegador
  autenticado ponta a ponta sem essa evidência.

Para usar: http://127.0.0.1:5175/education, atualizar a página/dados. Sessão válida
existente no mesmo origin continua usando o mesmo Supabase Auth. Se necessário,
entrar novamente. Conta possui acesso apenas ao piloto autorizado.

Para iniciar futuramente, com porta livre e configuração privada já salva:

```bash
cd /home/otavionotfound/.codes/NERDFUDIDO/devleague-agent-bridge
npm run pi:dev:supabase
```

As tabelas/migrations foram verificadas no documento 41; a conexão e builds no 42.
Este documento supersede o status pendente de aprovação/cutover desses registros.
Nenhum commit, push, merge, deploy de aplicação ou coordenador novo. Worktree
bridge/task-5, original/main intactos. Checkpoint final:
state/checkpoints/supabase-cutover-2026-12-08/final.
