# 42 — Conexão PostgreSQL verificada; transferência pendente

> Atualização: usuário aprovou a transferência; cópia e troca da API foram
> concluídas com verificação. Ver documento 43. O bloqueio abaixo é histórico.


08/12/2026. Usuário preencheu DATABASE_URL no arquivo local ignorado e forneceu
Downloads/prod-ca-2021.crt. Certificado público Supabase Root 2021 CA, válido até
26/04/2031, SHA256 807025AD50D4ED219D2C9C7D299C004F824EB00CF7F65AFEF607D07B72E6CAFA.

Diagnóstico: verificação TLS inicial recusou CA não configurada. Com CA correta,
auth retornou 28P01. A senha tinha um par externo de colchetes do placeholder.
Removeu-se somente esse par, preservando a senha interna e codificando a URI, com
backup privado do .env. Nenhuma senha/URI foi exibida ou incluída no repositório.
Novo teste: PASS, certificado/hostname verificados, conexão direta, 16 migrations,
zero perfis na aplicação remota. Auth remoto existente permanece preservado.

Código preparado: scripts/pi-supabase-dev.mjs aceita DATABASE_URL configurada
apenas para o projeto de desenvolvimento autorizado pfyhseakxuhbcskauuii em conexão
direta/session mode. Sem URI, mantém fixture local validada. Habilitação remota do
guard existente ocorre somente após validar destino. Sem troca silenciosa para
outro projeto. Falha de readiness encerra startup em vez de esconder indisponibilidade.
packages/persistence/src/postgres/database.ts usa CA explícita via
DEVLEAGUE_DATABASE_CA_FILE, TLS rejectUnauthorized=true; parâmetros de URI não
substituem a validação do certificado. CA pública fica em apps/api/supabase-ca.crt.
Nenhuma verificação TLS foi desativada e a proteção global de banco remoto foi
mantida. Modos competitivos continuam false.

Checks: lint PASS; builds persistência/API PASS. API temporária contra Supabase:
GET health/ready 200 e /me anônimo 401 PASS. Essa API foi fechada após a verificação.
O preview ativo na 5175 continua usando o banco local para não surpreender o usuário
com outro perfil. Não se declarou migração de dados/cutover concluído.

## Bloqueio explícito da revisão automática

A tentativa de preparar/executar transferência de perfil para o banco remoto foi
rejeitada por auto-review: dados pessoais e de autorização exigem consentimento
explícito do usuário para o payload e destino. Não houve execução da transferência,
nenhuma alternativa indireta foi usada e os dados locais permanecem intactos.

Proposta concreta aguardando aprovação: copiar, sem remover origem, somente a conta
OtavioNotFound (app_user, profile e registro técnico rating_account necessário ao
bootstrap), seus consent_record já aceitos, a organização de piloto e membership
TEACHER previamente autorizado, para o mesmo projeto Supabase de desenvolvimento.
Conferir identidade contra auth.users existente, recusar conflitos/overwrites e
recusar automaticamente caso existam turmas/dados dependentes que exijam ampliar
escopo. Não transferir fixtures de outras contas. Nenhuma senha ou token faz parte
da transferência. Só reiniciar o preview no destino depois da autorização e dos
checks de cópia concluídos.

Arquivos: packages/persistence/src/postgres/database.ts;
scripts/pi-supabase-dev.mjs; apps/api/supabase-ca.crt (público); este relatório.
Worktree bridge/task-5, original/main intactos. Checkpoint final:
state/checkpoints/supabase-connection-2026-12-08/final.
Nenhum commit/push/deploy ou novo coordenador foi iniciado.
