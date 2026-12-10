# 65 — Recuperação no Windows do curso — 10/12/2026

Escopo: continuidade ADR-011, RF-PRACTICE-003, RF-EDITOR-001, PI-SEC-001 e
PI-EDU-001. Recuperação e validação, sem redesign ou nova funcionalidade.

## Checkout recuperado

- Pasta: `C:\Users\Aluno 27\NERDFUDIDO\devleague`.
- Branch: `feat/standard-practice`.
- Entrada limpa em `9306cda4d5fccbea3884640462edd5bc6f9eb5f6`, um único worktree.
- `git fetch origin --tags` e `git merge --ff-only origin/feat/standard-practice`
  concluídos; HEAD **`20a2847f57557189feace91df6903489f9e026b2`**, 11 commits recuperados.
- O terminal inicialmente tinha rede bloqueada; objetos foram obtidos pelo conector
  GitHub e verificados por SHA antes de qualquer atualização. Após a liberação de
  rede, o fetch Git normal confirmou a branch e a atualização por fast-forward.
- Nenhum reset, clean, stash automático, merge em main, push, deploy ou migration.
- `.env` e `apps/web-vite/.env.local` permaneceram byte a byte iguais, conferidos
  por hash antes/depois. As contas sintéticas privadas existentes foram reutilizadas.
- Tags `v0.1.0-education-mvp` e `v0.2.0-standard-mvp` preservadas.

## Ambiente e frontend em execução

CMD funcional. O pnpm **11.16.0** já estava instalado em
`C:\Users\Aluno 27\AppData\Roaming\npm`, fora do PATH inicial; foi reutilizado.
Node global **26.12.1** preservado. Node **24.24.0** foi disponibilizado em cache
isolado via `npm.cmd exec --yes --package=node@24 -- node -p process.execPath`,
sem substituir a instalação global. Testes, builds e Vite usaram Node 24.

Dependências frontend existentes funcionaram, incluindo esbuild. Somente o conjunto
ausente do backend foi ligado a partir do store existente com
`pnpm.cmd install --frozen-lockfile --filter '@devleague/api...'`:
281 pacotes reutilizados, zero downloads, sem mudar o lockfile.
Nenhuma política de segurança, permissão de esbuild ou instalação global foi alterada.
Chrome instalado foi reutilizado pelo Playwright, sem baixar outro navegador.

Vite permanece em **http://127.0.0.1:5173/**, PID observado **15340**, Node 24,
bind de loopback e porta estrita. Configuração conectada existente aponta o proxy
para a API Render de desenvolvimento, com fixture auth desativada.

- Site: http://127.0.0.1:5173/
- Design demonstrativo: http://127.0.0.1:5173/home?mode=preview
- Biblioteca: http://127.0.0.1:5173/practice?mode=preview
- Coleções: http://127.0.0.1:5173/collections?mode=preview
- Education: http://127.0.0.1:5173/education?mode=preview

Se for necessário iniciar novamente depois de fechar o processo atual, use um
PowerShell nesta pasta, mantendo o PATH alterado somente nesse terminal:

```powershell
$node24Bin = 'C:\Users\Aluno 27\AppData\Local\npm-cache\_npx\387698761821791d\node_modules\node\bin'
$env:Path = $node24Bin + ';C:\Users\Aluno 27\AppData\Roaming\npm;' + $env:Path
node --version
pnpm.cmd --version
pnpm.cmd --filter @devleague/web-vite dev --host 127.0.0.1
```

Confira primeiro se a porta 5173 já responde; não iniciar um segundo servidor nem
reinstalar dependências existentes. O cache Node acima já existe neste computador.

Logs e scripts temporários de verificação: `output/playwright/recovery/`, ignorado
pelo Git. A memória/documentação desta recuperação são alterações locais de trabalho;
não constituem novo commit publicado.

## Bloqueio concreto: relógio do Windows

O Windows estava cerca de **10.800 segundos (três horas) adiantado** frente aos
headers HTTPS `Date` de GitHub, Supabase e Render. O fuso está correto em
`E. South America Standard Time`, UTC−03; a hora absoluta está incorreta.
`w32tm /query /status` informou **não sincronizado**, fonte `Local CMOS Clock`,
sem sincronização anterior. `w32tm /resync` falhou com **Acesso negado (0x80070005)**.
O relógio do sistema não foi alterado; requer sincronização por administrador.

Com a hora nativa, logins chegaram a funcionar, porém o Supabase tentou renovar
tokens recém-emitidos e retornou **429 / Request rate limit reached**.
A primeira suíte de pilares parou no login durante o aquecimento; a segunda
completou todas as jornadas funcionais, mas falhou no assert final de console
por 429. A suíte de sessão local nativa também falhou por 429.
Essas execuções continuam registradas como FAIL.

Para isolar a causa, a execução controlada usou **`page.clock.setSystemTime` somente
nos navegadores Playwright**, alinhado ao header HTTPS de Render. Nenhum token,
resposta de autenticação ou dado conectado foi fabricado; nenhuma assertion
funcional ou de console foi removida. Essa condição não corrige o navegador comum
do usuário, nem equivale a aprovação do Windows com seu relógio atual.

## Resultados executados nesta recuperação

| Verificação | Resultado e condição |
| --- | --- |
| Frontend: `pnpm.cmd --filter @devleague/web-vite test` | **56 PASS**, 0 FAIL, 0 SKIP, Node 24 |
| `pnpm.cmd exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm.cmd --filter @devleague/web-vite build` | **PASS**, aviso existente de chunks Monaco >500 kB |
| `pnpm.cmd --filter @devleague/api... build` | **PASS**, sem iniciar API/worker/matchmaker |
| Gates existentes: pilot-environment, matchmaking.service, matches.controller | **23 PASS / 1 FAIL** no Windows; detalhe abaixo |
| Demonstração independente, navegador com hora nativa | **PASS**, site, prática, Coleções, rascunhos, Monaco/fallback, Arena, comunidade em duas abas, Education professor/aluno e switcher; cinco larguras, zero chamadas API e zero erros |
| Sessão conectada local, relógio corrigido somente no browser de teste | **PASS**, professor/aluno, sessão/refresh/nova aba/logout, Standard/Education, Monaco, pendência/save/refresh e restauração do rascunho; cinco larguras; zero erros inesperados |
| Biblioteca/Coleções conectadas, relógio corrigido somente no browser de teste | **PASS**, todos os links/contagens, filtros combinados, rascunhos, refresh, cinco larguras, Enter e continuidade Education |
| Sessão no Preview, tentativa 1 com hora nativa | **FAIL**, 429 no console, parou no fluxo do professor |
| Sessão no Preview, tentativa 2 com relógio corrigido somente no browser de teste | **PASS integral**, professor/aluno, cinco larguras, conta compartilhada, refresh/nova aba/logout, Monaco, pendência/save/refresh e restauração do texto original, zero erros inesperados |

A única falha de gates é uma expectativa POSIX em
`apps/api/src/hosting/pilot-environment.test.ts:19`: espera
`/tmp/devleague-api/supabase-ca.crt`, enquanto `node:path.resolve` no Windows retorna
`C:\tmp\devleague-api\supabase-ca.crt`. Os demais 23 testes passaram, incluindo
os cenários fail-closed. Não foi alterado teste ou backend para ocultar a falha.

## Preview e evidência anterior

Preview: **https://dev-league-5l5zs5kmd-otavio-moury-s-projects.vercel.app/home**.
Deployment `dpl_CVt1Tej73gkB5mRjaKHTz2ogiv1i`, **READY** confirmado pelo conector
Vercel, aplicação **`c1f960da321c9b567f0e5f1d0dfe85a00a9e231d`**.
JS/CSS continuam idênticos por SHA-256 ao build local. Health/readiness retornaram
**200** e acesso sem autorização Vercel retornou **302**. Proteção preservada.

O acesso automatizado usou link temporário autorizado do conector Vercel e cookie
restrito ao Preview, pois não havia CLI Vercel autenticada neste Windows. O adapter
temporário da suíte altera somente a obtenção desse acesso, não seus asserts.
Sessões/cookies não foram exportados como artefatos de evidência.

O relatório original [preview-verification.json](assets/pillars/preview-verification.json)
foi efetivamente lido: tentativa 1 falhou nos pilares e na sessão por transporte;
tentativa 2 aprovou pilares e continuou com sessão **FAIL** no assert final de
console (`ERR_NETWORK_CHANGED`), embora as jornadas e restauração terminassem.
Essa evidência histórica não foi reescrita como sucesso.

Foram feitas exatamente **duas tentativas hospedadas nesta recuperação**: a primeira
falhou por 429 com hora nativa; a segunda passou integralmente com a condição de
relógio de teste descrita acima. Não houve `ERR_NETWORK_CHANGED` nessa execução
aprovada. Isso acrescenta uma evidência nova; não altera o FAIL da sessão anterior.
As escritas sintéticas Standard opt-in restauraram o texto original nas duas suítes
conectadas aprovadas; Education foi somente regressão de leitura.

[Relatório consolidado e sanitizado](assets/course-recovery/verification.json).
Ele preserva os FAIL nativos e marca explicitamente a condição de relógio das
execuções aprovadas. Capturas e adapters temporários continuam somente em
`output/playwright/recovery/`; o arquivo temporário de acesso protegido foi removido
após as execuções, sem publicar credenciais ou exportar sessões.

## Apresentação de 11/12 e limites

O design vigente dos [pilares 64](64_STANDARD_PILLARS.md) e da
[Biblioteca/Coleções 63](63_STANDARD_LIBRARY_COLLECTIONS.md) foi preservado.
Capturas atuais foram inspecionadas; nenhuma mudança visual foi feita.
O roteiro mais recente está no documento 64; o documento 59 contém histórico.

A demonstração local está disponível para inspeção e é o fallback validado.
Para apresentar conectado no navegador comum deste Windows, **sincronizar a hora
com administrador antes do ensaio**, aguardar eventual rate limit e aquecer Render.
O frontend continua rodando. Não afirmar que o computador está integralmente pronto
para autenticação enquanto esse bloqueio existir.

Arena continua sem multiplayer, judge, resultado ou rating. Comunidade é uma
demonstração no navegador, sem backend social ou persistência entre computadores.
Education demo mantém estado em memória e reinicia ao recarregar; rascunhos Standard
demo e perguntas demo são locais à origem/perfil. Conta e autorização conectadas
continuam reais nas execuções assim identificadas.

Não executados nesta recuperação: Safari/Firefox, leitor de tela, expiração natural
de sessão, carga/concorrência, novo projeto Education completo hospedado, novo envio
ou publicação de feedback Education. Sem mudanças de schema, infraestrutura,
serviços/planos, gates, contratos ou lógica de negócio. Próximo passo é o usuário
inspecionar a implementação; não iniciar novo redesign.
