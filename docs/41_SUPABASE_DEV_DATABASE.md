# 41 — Banco Supabase de desenvolvimento

08/12/2026. Usuário confirmou que pfyhseakxuhbcskauuii (DevLeague) é exclusivamente
de desenvolvimento/teste e autorizou corrigir tabelas e banco por MCP. A conexão
OAuth finalmente ficou disponível. get_project retornou ACTIVE_HEALTHY, PostgreSQL
17.12, us-west-2. Inspeção inicial: nenhum schema devleague, nenhuma tabela da
aplicação nem migrations Supabase; um usuário de Auth existente.

## Alterações remotas efetivas

1. Migration Supabase 20261208130725, devleague_baseline_0001_through_0016:
   reproduz as 16 migrations SQL existentes do worktree task-5, sem reescrevê-las.
   Guarda recusa schema devleague preexistente. O ledger devleague.schema_migration
   registra cada nome original e SHA-256 original; 16 entradas e zero divergências
   verificadas automaticamente. Todas as tabelas da aplicação são novas.
2. Migration 20261208130749, devleague_private_schema_security:
   schema devleague privado, sem USAGE/tabelas/sequências/funções para PUBLIC,
   anon ou authenticated; defaults protegidos. RLS nas 36 tabelas, sem políticas
   de acesso direto. A autorização por tenant/recurso continua no backend NestJS.
   Trigger de publicação tem search_path fixado. EXECUTE público da função
   administrativa preexistente public.rls_auto_enable() foi revogado; ela e o
   event trigger permanecem existentes/ativos. Código desse endurecimento está
   em scripts/supabase-private-schema.sql, aplicado via apply_migration.

Não houve reset, exclusão de dados de usuário, alteração de auth.users, concessão
de papel a partir de user_metadata, exposição das tabelas pela Data API, deploy,
criação de serviço/branch paga ou habilitação de judge/ranked. A migration histórica
0010 limpa rating_history, mas aqui ela incidiu somente em tabela recém-criada e
vazia dentro da baseline com guarda; não é um script para reaplicar sobre dados.

As 36 tabelas incluem a base da identidade, Education, Talent e Arena, pois a cadeia
existente e o bootstrap compartilham dependências. Isto não habilita execução,
competição ou expansão de produtos secundários. Nenhuma fixture local foi copiada.

## Evidência remota

- Antes/depois: auth.users permanece com 1 registro, sem leitura de e-mail/token.
- 36 tabelas; todas com RLS; uso de schema por anon/authenticated = false.
- EXECUTE da função administrativa para anon/authenticated = false.
- 16 entradas de ledger, checksums idênticos aos arquivos locais.
- Uma transação sintética validou: professor/aluno, matrícula, configuração de
  projeto, publicação imutável, entrega única, FK negando aluno não matriculado,
  estrutura de rascunho/marcos e feedback privado até liberação. Rollback completo
  retirou apenas esses dados temporários; nenhum usuário de aplicação permaneceu.
- Essa evidência é de constraints e persistência SQL, não equivale a um teste HTTP
  remoto autenticado ou à validação da conta pessoal no navegador.

Advisor após as mudanças: checks de segurança/performance/saúde completos.
Os dois avisos de função SECURITY DEFINER exposta foram resolvidos. Permanecem:

- [Proteção de senhas vazadas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)
  desabilitada: configuração Auth não foi alterada nem contratado plano pago.
- [RLS sem policy](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy):
  informativo intencional para schema privado acessado somente pelo backend.
  Não criar políticas permissivas só para esconder o aviso.
- [FKs sem índice](https://supabase.com/docs/guides/database/database-linter?lint=0001_unindexed_foreign_keys):
  13 recomendações da cadeia histórica; avaliar conforme consultas/carga.
  Índices ainda sem uso são esperados em banco novo; nenhum foi removido.

## Limite atual e conexão da aplicação

O banco novo está preparado. **O preview da API ainda usa o PostgreSQL local.**
Somente Auth aponta ao Supabase novo. Não se declarou cutover concluído.
MCP fornece autorização para administrar/query SQL, não fornece a senha de conexão
PostgreSQL usada pelo driver da API. É necessária a URI de conexão privada do
projeto (painel Connect), configurada fora de issues/chat em arquivo local ignorado.
A chave publishable é de frontend/Auth e não substitui essa credencial.

O iniciador pi:dev:supabase continua protegendo o banco local descartável. Uma troca
para o banco remoto exige adaptar esse iniciador para validar explicitamente este
projeto de desenvolvimento, configurar TLS e a conexão privada, transferir somente
os dados locais aprovados e verificar o fluxo HTTP. O usuário OtavioNotFound e seu
vínculo de professor local foram preservados, mas não foram copiados para o banco
remoto nem substituídos por uma nova identidade.

Próximos passos concretos: configurar URI local privada, fazer transferência
controlada dos dados aprovados sem duplicar perfis e validar o backend contra esse
banco. Não pedir senha/service_role em mensagem pública. Não usar chave privilegiada
no frontend. Não migrar fixtures de terceiros por conveniência.

## Continuidade local

Worktree bridge/task-5, baseline e0a3819; original/main intactos e trabalho não
commitado preservado. Arquivos deste incremento: este relatório e o SQL de segurança.
Nenhuma migration original foi editada. Baseline SQL gerada e relatório de aplicação
ficam na auditoria privada do bridge em state/supabase-development.
Checkpoint final: state/checkpoints/supabase-dev-2026-12-08/final.
Nenhum novo coordenador/sessão autônoma foi iniciado.
