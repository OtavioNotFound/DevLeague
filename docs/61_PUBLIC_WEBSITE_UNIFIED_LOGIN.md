# 61 — Site público e entrada única

Rodada de 09/12/2026, base `53e38bd` em `feat/standard-practice`.

## Diagnóstico antes de editar

A landing React já existia em `/`, porém o cabeçalho oferecia áreas privadas sem
entrada explícita e dava destaque equivalente a Talent/Platform API/Arena. Standard
não aparecia na explicação de produtos. Não foi reproduzido um 404 da landing no
Vite; proteção Vercel continua sendo uma barreira distinta do login DevLeague.

Com as contas reais: Education → Standard → Education e refresh na mesma aba não
pediram outro login. **Reproduzido em nova aba da mesma origem:** formulário de login
novamente, porque `session.js` configurava Supabase em `sessionStorage`. O provider
já era único na raiz; não foi reescrito como se houvesse um cliente por produto.
Não se afirma que esta era a única causa observada pelo usuário: origens distintas,
URLs de outros deployments e proteção Vercel têm sessões diferentes.

## Mapa de acesso definido antes da implementação

| Rota | Acesso | Função |
| --- | --- | --- |
| `/` | Público | Landing e caminhos de prática/ensino |
| `/pratica` | Público | Explica prática individual e oferece demonstração |
| `/ensino` | Público | Explica Education e vínculo institucional |
| `/login?next=…` | Público | Entrada única; destino interno conhecido validado |
| `/home` | Conta | Retomada pessoal e turma em escopo |
| `/practice`, `/practice/:id` | Conta | Catálogo e Monaco/rascunho |
| `/dashboard` | Conta, preservada | Resumo de prática compatível com links anteriores |
| `/education?...` | Conta | Turma/atividade/seção preservadas na query |
| Rotas pessoais com `mode=preview` | Público, demonstração explícita | Dados fictícios, separados da conta |
| `/talent`, `/developers`, `/arena` | Legadas, secundárias | Sem nova implementação nesta rodada |

Links diretos pessoais sem sessão mostram a entrada única no próprio endereço,
preservando o destino. `/login` retorna com replace ao `next` permitido; URLs
externas, protocolos relativos, rotas de login e modo demonstrativo são recusados.
Não há redirect enquanto a sessão inicial está carregando.

## Direção visual e limites

Marca SVG e título original “Seu código. Seu próximo nível.” preservados. Paleta:
canvas #0a0a0a, carvão #151515/#202020, texto #f1f1ef, secundário #b4b4b4 e vermelho
#b11226. Switzer local. Hero com texto/ação à esquerda e composição fiel do desafio
à direita; no mobile, leitura e ação precedem o visual. Duas jornadas com passos
reais, sem depoimentos, métricas ou promessas de judge. Exemplos ilustrativos têm
legenda. Cabeçalho público e rodapé próprios; navegação pessoal fica no shell.

A recomendação genérica de ui-ux-pro-max sugeriu depoimentos/Inter/paleta verde;
foi descartada por conflitar com as evidências e a identidade solicitada. Mantidos
princípios úteis de legibilidade, foco e ações claras. Sem animação ornamental,
nova dependência, Next.js ou TypeScript frontend.

Navegação pessoal passa a Início / Prática / Education. `/dashboard` continua
acessível como resumo; catálogo não compete com um segundo produto “Standard”.
Removidos banners conectados, abas de ambiente e switches de prévia. Demonstração
entra pelo site/menu secundário e tem indicador compacto com retorno ao site.
Limitações de persistência ficam perto de salvar/enviar, não em avisos repetidos.
Troca de instituição fica recolhida sob demanda, com a turma visível. Nomes reais de instituições e turmas não são renomeados.

## Sessão e segurança

Supabase singleton/provider continuam compartilhados. Armazenamento passa ao
`localStorage` da mesma origem, com migração somente da chave Auth do projeto,
sem copiar rascunhos ou sobrescrever conta persistente mais recente. A chave antiga
é removida para não reviver login após logout. Storage durável indisponível usa
fallback por aba com aviso. Em computador compartilhado, sair ao terminar.
Nenhum token vai para Git/URL/log. Autorização continua nos contratos NestJS;
role/matrícula não são inferidos no frontend. SDK mantém refresh e eventos de sessão.

Uma falha de perfil agora mostra recuperação explícita e mantém a sessão, em vez
de apresentar onboarding como se o perfil não existisse. Demonstração não substitui
falha autenticada. Políticas, payloads e regras de matrícula/feedback preservados.

Fontes consultadas: [Supabase onAuthStateChange](https://supabase.com/docs/reference/javascript/auth-onauthstatechange)
e [changelog](https://supabase.com/changelog.md), sem breaking change JS relevante
nesta operação. Skills: frontend-design, ui-ux-pro-max, Supabase, React best practices
e webapp-testing/Playwright. Python Playwright ausente; reutilizado o Playwright JS
instalado e os scripts de regressão existentes, sem dependências novas.

## Evidências

| Check executado | Resultado |
| --- | --- |
| Unitários frontend | **45 PASS**; baseline 41 + três casos de migração/storage e um de destinos seguros |
| `pnpm exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm --filter @devleague/web-vite build` | **PASS**, 20,43 s; aviso conhecido de chunks Monaco >500 kB |
| `site-session-browser-smoke.mjs` local | **PASS real**, dois perfis, um login por jornada, destino/query, dashboard legado, home/Prática/Education, refresh, nova aba, menu público autenticado, logout entre abas e após refresh, destino externo recusado |
| Mesmo smoke: visitante | **PASS** `/`, `/pratica`, `/ensino`, navegação pública, demo deliberada e retorno; API bloqueada sem receber requisições das páginas públicas |
| Mesmo smoke: rede/rascunho | **PASS** erro de perfil com retry sem perder sessão; Standard Monaco/pendência, saída cancelada, save/refresh e painéis mobile; texto sintético anterior restaurado |
| Responsividade | **PASS** 1440/1024/768/390/320 em público, home, catálogo, workspace e professor/aluno; sem overflow horizontal; menus/Escape/foco |
| Console do smoke real | Zero `pageerror` e `console.error` inesperados; falhas de transporte e 404 de autorização deliberados excluídos e identificados no teste |
| `unified-connected-smoke.mjs` | **PASS real** login, turma/matrícula, exercício/rubrica/publicação, Monaco/draft/envio do aluno, feedback privado invisível → publicado, nota após refresh; 404 por isolamento/permissão e 401 sem sessão; logout/login |
| `unified-connected-inspection.mjs` | **PASS real** contexto, revisão/feedback, cinco larguras, home parcial com retry e save offline preservando código |
| `unified-product-smoke.mjs` | **PASS demonstração** navegação, dados separados, salvamento/retomada, cinco larguras, conta, Escape e reduced motion |
| Monaco | **PASS** dez sequências de teclado real, 1440/390, fallback e refresh exatos |
| Education produto | **PASS demonstração** exercício e projeto, turma, rubrica, submissão/revisão/feedback, mobile e teclado |
| Contrato Education | **PASS** TEACHER/STUDENT com HTTP simulado; não contado como aceite real |
| Health/readiness | **200 reais** através do frontend local e dos serviços existentes |

Relatórios sanitizados: [verification.json](assets/site/verification.json). Scripts JS
usam Chromium instalado, sem dependência nova. Comandos principais:

```bash
pnpm --filter @devleague/web-vite test
pnpm exec eslint apps/web-vite/src --max-warnings=0
pnpm --filter @devleague/web-vite build
RUN_SITE_DRAFT_WRITE=true node scripts/site-session-browser-smoke.mjs
RUN_CONNECTED_PRODUCT_SMOKE=true \
  HOSTED_ACCOUNTS_FILE="$HOME/.config/devleague/hosted-pilot-accounts.env" \
  PLAYWRIGHT_BROWSER_CHANNEL=chromium node scripts/unified-connected-smoke.mjs
```

O primeiro smoke de sessão falhou por esperar o rótulo antigo “Correções” em vez
de “Entregas e feedback”; o primeiro smoke de escrita chegou até feedback e
autorização, mas esperou o título antigo de login no logout. Seletores corrigidos,
ambos reexecutados com PASS. Nenhuma falha de autorização foi mascarada. A captura
inicial de detalhe antecipava o carregamento; o teste final aguarda feedback visível
antes de capturar. As duas execuções de escrita deixaram atividades e turmas de
isolamento sintéticas, preservando dados existentes; sem SQL/alteração Auth/schema.

## Antes e depois

- [Landing antes](assets/site/landing-before.png) → [landing depois](assets/site/landing-after.png): produtos principais e entrada explícita, hero com desafio e CTA concreta.
- [Landing 390](assets/site/landing-after-390.png), [menu público](assets/site/navigation-390.png).
- [Home pessoal](assets/site/personal-home.png), [Prática](assets/site/practice.png).
- [Professor](assets/site/teacher.png), [aluno 390](assets/site/student-390.png): instituição recolhida, turma real visível e navegação pessoal sem controles de ambiente.

## Limitações e apresentação

Pronto para ensaio em Chromium com o roteiro 59 atualizado por este mapa. Aquecer
Render Free antes da apresentação. Contas dependem da rede; o site público e a
demonstração continuam disponíveis sem API. Education demonstrativo reinicia no
refresh; Standard demo salva neste navegador. Conectado usa backend real; nenhuma
falha vira demonstração automaticamente.

Não reexecutados: Safari/Firefox, leitor de tela, expiração natural de token até o
prazo real e projeto completo hospedado nesta rodada (há aceite histórico 55 e
projeto demonstrativo reexecutado). Refresh de sessão continua responsabilidade do
SDK existente. Não alterados backend, migrações, infraestrutura, main ou marcos.
Browser Storage é por origem: localhost/127.0.0.1 e URLs diferentes de Preview não
compartilham login. O acesso protegido Vercel pode pedir autenticação própria antes
de mostrar inclusive o site público; não é login DevLeague e não foi desabilitado.

## Publicação

- Implementação **`088d570571e170df81754f9127cbb1646bebec1c`**, branch remota `feat/standard-practice`.
- **https://dev-league-k4crlh1ja-otavio-moury-s-projects.vercel.app/**.
- Deployment `dpl_HVpiaL1eURuJo4V7RN7AQSxEUHkx`, **READY**, Git/SHA/branch conferidos; build remoto 22,2 s.
- Artefato `/assets/index-BoSGQr-w.js` igual ao build local; marcadores do novo site/login e Supabase dev aprovado presentes; fixture de autenticação ausente.
- Proteção preservada: requisição sem acesso Vercel retorna **302**. Testes de visitante usam acesso Vercel autorizado, mas **sem login DevLeague**.
- `site-session-browser-smoke.mjs` no novo Preview: **PASS real** em visitante, professor e aluno, incluindo todas as jornadas da tabela; health/readiness **200**; zero erros inesperados de console/JavaScript.
- Header OIDC temporário restrito à origem exata do Preview; nenhum envio desse header ao Supabase e nenhum estado de browser ou token publicado.
- Capturas selecionadas acima agora são do Preview efetivamente testado; baseline permanece local antes da alteração.

Reprodução autorizada no computador configurado:

```bash
TEST_FRONTEND_ORIGIN=https://dev-league-k4crlh1ja-otavio-moury-s-projects.vercel.app \
  SITE_REPORT_DIRECTORY=output/playwright/site/preview \
  RUN_SITE_DRAFT_WRITE=true \
  HOSTED_ACCOUNTS_FILE="$HOME/.config/devleague/hosted-pilot-accounts.env" \
  PLAYWRIGHT_BROWSER_CHANNEL=chromium \
  npx --yes vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/site-session-browser-smoke.mjs
```

O teste com escrita é restrito às contas sintéticas, salva/restaura Standard e faz
Education somente leitura. A autoria/envio/feedback reais foram executados pelo
smoke conectado local contra os mesmos serviços, registrados separadamente. O
script `site-artifact-smoke.mjs` verifica somente o artefato e a proteção deste Preview.

O commit posterior de handoff acrescenta evidências/documentação/scripts; não altera
arquivos da aplicação de `088d570`. A URL acima é imutável e foi realmente testada;
um build automático de documentação não substitui essa evidência. Corrigida também
uma linha em branco final apontada pelo check de whitespace; `git diff --check`
passou no fechamento. Render/Supabase não foram reconfigurados ou reimplantados.
