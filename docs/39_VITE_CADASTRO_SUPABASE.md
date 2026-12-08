# 39 — Cadastro Supabase no Vite

> Atualização: perfil e aceites agora estão disponíveis no Vite. O iniciador
> temporário foi substituído por comando permanente. Ver documento 40.


08/12/2026. O acesso de Education agora contém “Já tenho conta” e “Criar conta”.
Cadastro pede nome de usuário, e-mail, senha e confirmação, com declaração 18+.
Chama signUp do Supabase SDK com desired_username como preferência não confiável;
nenhum papel é concedido via user_metadata. Mostra confirmação por e-mail quando
não recebe sessão. Não revela se o endereço já pertence a uma conta existente.
Senha não é enviada à API DevLeague, nem salva em storage/logs.

Na fixture, a opção informa que cadastro real não está disponível; não cria usuários
falsos nem envia credenciais da demonstração ao Supabase hospedado.
Os arquivos locais ignorados do Vite/API/fallback apontam para o novo projeto
pfyhseakxuhbcskauuii. URL base sem /rest/v1/. Auth settings e JWKS públicos
responderam HTTP 200; assinatura ES256 compatível com a API existente.

Este incremento cria identidade no Auth. Perfil interno, aceites do produto e
vínculos de Education continuam sendo etapas separadas; conta nova não é professor
nem ganha matrícula automaticamente. O fluxo existente do fallback ainda contém
bootstrap/aceites; não se declara onboarding completo de Education no Vite.
Não foram criadas tabelas nem usuários no Supabase hospedado nesta alteração.

Validação: lint e build PASS; warning de chunk Monaco preservado. Chromium com
signup interceptado: senhas diferentes impedem requisição, sucesso sem sessão
orienta confirmar e-mail, erro permite tentar novamente, nenhum role enviado,
retorno ao login e 320/768/1440 sem overflow, zero pageerrors.
Não foi feito um cadastro real nem enviado e-mail em nome do usuário.
Teste reproduzível com servidor Vite na 5175: node scripts/pi-signup-smoke.mjs.

A sessão interativa abriu http://127.0.0.1:5175/education com Supabase Auth real
e API/DB descartável local. 5173 permanece fixture sintética. O launcher temporário
local é /tmp/devleague-signup/start-real.mjs; sua execução exige a configuração
privada já existente do bridge. Não utiliza produção nem altera firewall.

Arquivos: src/education-connected.jsx e src/styles.css em apps/web-vite;
scripts/pi-signup-smoke.mjs; este documento. Checkout original intacto.
Backup inicial: state/upgrades/signup-1796733447993 do bridge. Checkpoint final:
state/checkpoints/signup-2026-12-08/final. Nenhum commit/push/deploy/autonomous start.
