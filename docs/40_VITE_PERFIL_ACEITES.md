# 40 — Perfil e aceites após Supabase Auth

08/12/2026. Supabase autentica a identidade, mas não cria automaticamente app_user,
profile ou vínculos Education. A tela anterior tentava carregar o workspace antes
 de existir perfil. Além disso, o iniciador temporário Supabase omitiu
requestIdMiddleware/ApiExceptionFilter; o código USER_NOT_BOOTSTRAPPED ficava fora
do envelope esperado e era mostrado como 404 genérico.

Correções:

- AccountSetup verifica /me antes de abrir o workspace. Conta nova recebe formulário
  de nome de usuário; POST /users/bootstrap usa identidade do JWT verificado.
- GET /me/policy retorna versões de termos/privacidade, protegido por JwtAuthGuard.
  Perfil não elegível recebe textos da alpha e aceites separados/obrigatórios,
  inicialmente desmarcados. POST /me/consents exige as versões atuais.
- Nenhum papel, organização ou matrícula é concedido por metadata, formulário ou
  cadastro. Após os aceites, uma conta sem vínculo vê o estado vazio autorizado.
- E-mail não confirmado e conta indisponível têm mensagens próprias. Falhas têm
  atualização/retry e saída. Heading recebe foco na mudança de etapa.
- scripts/pi-supabase-dev.mjs substitui o iniciador temporário: Auth configurado
  no arquivo local ignorado, DB da aplicação exclusivamente loopback descartável,
  middleware/envelope padrão, gates competitivos false, bind 127.0.0.1:5175.
- Bridge reutiliza o mesmo launcher privado para os novos aliases; não inicia
  coordenador nem outro sistema de tarefas. Sem mudanças de schema/migrations.

Comandos na pasta do bridge:

```bash
npm run pi:dev:supabase
npm run pi:test:onboarding
```

O preview permanente foi iniciado nesta sessão em
http://127.0.0.1:5175/education. Não iniciar outra instância na mesma porta.
O endereço 127.0.0.1 funciona no computador onde o projeto está rodando.

Validação: API build PASS, testes API 50 PASS, lint PASS, Vite build PASS com aviso
Monaco preservado. Chromium/HTTP com issuer JWT local e PostgreSQL descartável
PASS: conta sem perfil, política autenticada (401 sem sessão), bootstrap, aceites
não implícitos, consentimento explícito, elegibilidade, nenhum membership concedido,
reload e 320/768/1440 sem overflow, zero pageerrors. Regressão original de navegador
Education/Talent/portal também PASS. Não houve criação/alteração de usuário remoto
em nome do usuário, nem inspeção da sessão pessoal do navegador.

Startup permanente verificado: Education HTTP 200; /api/v1/me sem sessão retorna
401 com error.code=UNAUTHORIZED e X-Request-Id, confirmando envelope corrigido.
Supabase login pessoal ponta a ponta não foi inspecionado; evidência funcional
controlada distingue isso. Conta pessoal ainda exige vínculo criado pelo operador.

Arquivos da aplicação: apps/api/src/users/users.controller.ts;
apps/web-vite/src/account-setup.jsx (novo); apps/web-vite/src/education-connected.jsx;
scripts/pi-onboarding-smoke.mjs (novo); scripts/pi-supabase-dev.mjs (novo);
docs/39_VITE_CADASTRO_SUPABASE.md (nota histórica); este relatório.
Bridge: package.json e src/pi-local-cli.mjs (aliases somente).
Worktree bridge/task-5, main/checkout original preservados; sem commit/push/deploy.
Backups state/upgrades/onboarding-*; checkpoint final
state/checkpoints/onboarding-2026-12-08/final. O coordenador permanece parado.
