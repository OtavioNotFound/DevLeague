# 57 — Standard publicado e handoff para o curso

09/12/2026. **Preview dos refinamentos verificado: PASS.** Não houve feature nova,
merge, deploy Render, mudança Supabase, migração ou configuração de hosting.

## Código, publicação e marcos

- Branch remota: **feat/standard-practice**.
- Implementação publicada e aceita: **4a1008c17e077a886e4fe536aaf57c3feed0de6c**.
- Aceite hospedado completo anterior: 91d8ba0; refinamentos posteriores nessa revisão.
- Projeto existente Vercel: dev-league-web, prj_WvJo0WgHA3OxqyBsQlvvjeNZirI9.
- Deployment: **dpl_BcXgZFkpg8eKfUC1YvjScJHe1fXL**, **READY**, source Git,
  branch feat/standard-practice, ambiente Preview (target não é production).
- URL protegida: https://dev-league-lqhv9rt7e-otavio-moury-s-projects.vercel.app/dashboard
- Tag anotado **v0.2.0-standard-mvp**, criado/publicado sem substituir tag anterior,
  aponta para **4a1008c17e077a886e4fe536aaf57c3feed0de6c**.
- Education preservado: v0.1.0-education-mvp → 7456309a04c1b9521c001fb49313e942ea193a8c.
- main permanece e0a3819d8a3272aae2eb0420096d372949b2f41e;
  hosting/render-pilot permanece 1ce71e6f3a0df710679aa059fcd197bf3b7dbd6e.

A inspeção encontrou o deployment automático da integração Git **já pronto para
esse SHA**, mesmo com o marcador skip vercel na mensagem do commit. Por isso foi
reutilizado e validado; não se criou um deployment/projeto duplicado. O conector
Vercel confirmou source Git, branch e githubCommitSha exatos. A interface hospedada
exibe os filtros/estados novos, e as jornadas abaixo rodaram nesse host.

Proteção SSO do projeto permanece ativa (all_except_custom_domains). Requisição sem
autenticação retornou **302 para vercel.com**. Os testes usaram OIDC temporário da
CLI autenticada, somente no host exato e aprovado do Preview. Nenhum link de acesso,
token, senha ou storage de sessão foi incluído no Git. Produção não foi promovida.

O tag foi escolhido **depois** da verificação hospedada dos refinamentos. Ele fixa
o código executável apoiado pela evidência, em vez do commit posterior que apenas
registra este handoff e adapta ferramentas de teste. O HEAD da branch poderá estar
à frente do tag; confira git rev-parse origin/feat/standard-practice após fetch.
O hash do commit final de documentação consta no relatório de entrega da sessão;
não há reivindicação de que esse HEAD posterior esteja publicado.

## Verificação do novo Preview

`scripts/standard-preview-handoff-smoke.mjs`: **PASS**, Chromium e serviços reais.
A verificação foi restrita aos refinamentos e a uma regressão Education curta:

- Catálogo autenticado com os quatro problemas publicados reais.
- Filtros com/sem rascunho, combinados com busca e reset; estado refletido no URL.
- Retomada do problema e da linguagem corretos.
- Texto pendente conservado em catálogo/dashboard, histórico e troca de linguagem;
  cancelamento da recarga nativa preserva edição que estava fora da tela.
- Save após falha de rede offline mantém source; retry explícito sincroniza e mostra
  data/hora. Cor e texto distinguem pendente, offline e salvo.
- Monaco real em mobile: alternância Enunciado/Editor conserva código e transfere
  foco. 320/768/1440 sem overflow. Captura mobile conferida.
- Save final recuperado exatamente após refresh no novo Preview.
- Education: conta STUDENT lê atividade e nota manual já publicadas; conta TEACHER
  abre Atividades/autoria. Ambas recarregam com papéis reais e UI operacional.
  Não foram criados novos trabalhos, turmas, vínculos ou feedbacks nesta conferência.
- `/api/v1/health` e `/api/v1/health/ready` pelo novo Preview: **200**.
- Zero pageerrors. Nenhum código submetido foi executado ou avaliado.

O smoke grava somente um rascunho sintético da conta dedicada pelo fluxo normal.
Não concede permissões nem usa banco diretamente. Não houve sign-out automático
ou mudança das credenciais. Os processos e arquivos de trabalho da casa ficaram
intactos; apenas os contextos de navegador criados pelo próprio teste foram fechados.

Não se repetiram conflitos, isolamento completo, Firefox e jornada Education de
publicação/entrega/revisão: já aprovados no documento 55. O incremento atual não
alterou backend ou Education. Testes unitários/build da implementação permanecem
os 31 PASS/lint/build de 56; não foram recontados como nova execução neste handoff.
`node --check` e ESLint recomendado JS/Node/browser dos dois scripts de verificação
alterados/novos passaram. `git diff --check` e inspeção de secrets passaram antes
do commit do handoff. Sem novos avisos de aplicação observados.

Relatório sanitizado, metadados Vercel selecionados e captura:
`docs/assets/standard-preview-handoff/`. A máscara magenta oculta a conta na captura;
não faz parte do design. O relatório de deploy não contém configuração privada.

## Reproduzir somente esta conferência

Com a CLI local autorizada e o arquivo privado já existente:

```sh
PREVIEW_ORIGIN=https://dev-league-lqhv9rt7e-otavio-moury-s-projects.vercel.app \
HOSTED_ACCOUNTS_FILE=/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env \
  npx vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/standard-preview-handoff-smoke.mjs
```

O harness aceita explicitamente esse novo host após inspeção, além dos alvos antigos
já autorizados. Não aceita um host arbitrário vindo do ambiente. O smoke completo
antigo continua fixado ao seu Preview original e não foi reexecutado aqui.

## Retomada no curso

Use os comandos PowerShell de [47 — configuração entre computadores](47_CROSS_DEVICE_SETUP.md).
O caminho histórico é `C:\Users\Aluno 27\NERDFUDIDO\devleague`. Não temos acesso
à máquina do curso nesta sessão e não assumimos que o checkout esteja limpo.
O guia começa por status/branches/remotes/worktrees e oferece clone separado ou
worktree novo; nenhum procedimento descarta alterações ou exige trocar a branch
original. Requisitos: Node **24.x**, pnpm **11.16.0**, Git.

Demonstração Standard em `/dashboard?mode=preview`; Education em
`/education?mode=preview`. Conectado em `/dashboard`, `/practice` e `/education` com
configuração **pública** Supabase recriada localmente e proxy Render já existente.
Credenciais das contas dedicadas e autenticação Vercel devem ser disponibilizadas
por mecanismo privado autorizado no curso; não constam do repositório. Sem elas,
use a demonstração. Não recrie contas, roles ou segredos globais.

Foi procurada memória de projeto/Obsidian nos diretórios locais de documentos,
projetos, configuração e agentes, incluindo instalação Flatpak. Nenhum vault,
obsidian.json ou memória DevLeague existente foi localizado. Não se criou vault
novo nem se declarou sincronização Obsidian; este documento e 47 são o handoff
versionado. Não foi necessário plugin externo para a transferência de código.

## Estado local preservado e limitações

Worktree Standard de casa: `/tmp/devleague-standard`. Código/testes/documentação
revisados da sessão são enviados em feat/standard-practice. Arquivos privados de
configuração, outputs de testes e credenciais continuam locais/ignorados.

Alterações anteriores **fora deste trabalho**, não revisadas para publicação e não
comitadas por esta sessão, foram mantidas onde estavam:

- Checkout original em main: .gitignore, README.md, package.json, pnpm-lock.yaml;
  não rastreados .prettierignore, .prettierrc.json, AGENTS.md, docs/28*, docs/29*, scripts/.
- Worktree bridge/task-3: docs/BRIDGE_IMPLEMENTATION_SMOKE.md não rastreado.
- Worktree bridge/task-5: vercel.json modificado.
- Worktree local hosting/render-pilot está atrasado em relação ao remoto; não foi
  trocado, atualizado ou usado como destino da publicação Standard.

Esses arquivos não são parte faltante do marco Standard: não foram misturados nem
forçados para Git para “sincronizar tudo”. Não foram apagados, sobrescritos ou
movidos. O bridge e os serviços locais não foram iniciados, encerrados ou reiniciados.

Sem bloqueio de conta/infraestrutura para o aceite executado. Limites do produto:
texto não salvo só fica na memória da área Standard, sem backup durável offline;
confirmar descarte/fechar perde texto pendente. Sem execução, conclusão automática,
ranking, merge de conflitos ou histórico de versões. Safari/leitor de tela não
verificados. Free hosting e backend de desenvolvimento preservados.

Próxima tarefa: retomar do tag/branch no curso, conferir o estado local e usar o
Preview como referência aceita; registrar problemas de uso demonstráveis antes de
iniciar qualquer incremento novo.
