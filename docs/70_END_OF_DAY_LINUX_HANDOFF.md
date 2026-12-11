# 70 — Encerramento do curso, retomada Linux e apresentação

10/12/2026, apresentação **11/12/2026**, entrega final **18/12/2026**.

## Contrato para a próxima sessão

O design Standard está aprovado. **Não redesenhar nem implementar novas features.**
Prioridade: sincronização, apresentação previsível, continuidade e correções somente
se um erro real impedir o uso. Leia `AGENTS.md`, `knowledge/Home.md`, esta nota e
[47 — comandos Linux](47_CROSS_DEVICE_SETUP.md). Detalhes do acabamento em 66/67,
evidências anteriores em 68 e roteiro/dados sintéticos em 69.

Branch: **`feat/standard-practice`**. Código aprovado: **`d26f19e68af036713b9f7037803ae280c8c5410e`**.
Base documental desta rodada: `21eecd742e647d6394c722c9778a599942562083`.
As alterações de encerramento são documentação/evidências, sem mudar a aplicação.
O HEAD remoto final deve ser conferido com `git ls-remote origin refs/heads/feat/standard-practice`;
um documento não contém o hash de seu próprio commit. O novo artifact implantado identifica exatamente `b99e4b3`; o commit documental final
acrescenta os resultados, mantendo o mesmo código de aplicação.

## Preview desta sincronização

**Novo Preview protegido READY:** https://dev-league-mwf4ihw4j-otavio-moury-s-projects.vercel.app/home.
**Commit implantado:** `b99e4b312d923e36458ce28daabf1d00efba86e3`.
Deployment `dpl_7ZmmvtxPqvLNozVSJAvp9Cx9Ubvq`, target Preview, plano Hobby.
Artifact conferido pela metadata Git da Vercel. Proteção ativa; requisição sem
autorização recebe 302. Fallback anterior preservado, sem cancelamento/remoção.

**PASS nesta rodada:** health e readiness HTTP 200 pelo proxy; PostgreSQL ready;
fontes/ícones/worker Monaco HTTP 200; dashboard/Home/prática/rascunho demo após
refresh, discussão sintética e Arena (confirmação → Monaco/edit/fallback →
encerramento → reinício), Education demo professor/aluno, zero chamadas API nas demos.
**PASS conectado nesta rodada:** professor/aluno reais de desenvolvimento, landing, login compartilhado, refresh/abas/logout, catálogo/busca/filtros, Monaco/textarea, salvar e recuperar rascunho após refresh, restauração do texto original; Education com atividades/entrega/feedback existentes e bloqueio de endpoint de professor para aluno. Nenhum erro inesperado de console/página. Hora ajustada somente no Playwright em -10800000 ms; Windows inalterado. [Relatório conectado](assets/end-of-day/hosted-connected.json).

Relatórios e screenshots públicas: [evidências de encerramento](assets/end-of-day/).
Comandos Linux: cinco blocos verificados por `bash -n`; execução na máquina Linux
**não realizada**, porque essa máquina não está conectada nesta sessão.

## Preservação e sincronização

- Checkout inspecionado: `C:\Users\Aluno 27\NERDFUDIDO\devleague`, feature branch,
  worktree limpo, fetch de branches/tags concluído, sem divergência remota inicial.
- Activity Center, shell Standard, Arena, Comunidade, Biblioteca, Coleções,
  landing, Education e sessão compartilhada preservados sem mudanças de UI.
- Código, três SVGs originais, fontes, testes, referências visuais, capturas e
  `knowledge/` já versionados. Documentos de encerramento e relatórios também incluídos no checkpoint remoto final.
- `.env` e `apps/web-vite/.env.local` permanecem privados e inalterados. Nada
  foi removido do Windows. Dependências, ferramentas instaladas e outros clones
  permanecem no computador. Não copiar arquivos privados automaticamente.
- Main, tags de MVP, banco, autorização, Render/Supabase e planos preservados.
  Somente Preview protegido; nenhuma produção, migration ou serviço pago.

## Validação local repetida nesta rodada

| Check | Resultado |
| --- | --- |
| Unitários frontend | **66 PASS, 0 FAIL, 0 SKIP** |
| ESLint `apps/web-vite/src --max-warnings=0` | **PASS** |
| Build Vite, Node 24.24.0/pnpm 11.16.0 | **PASS**; aviso conhecido de chunks >500 kB, incluindo Monaco |
| `git diff --check` | **PASS** |
| Instalações/reparos | Não necessários; ferramentas/cache existentes reutilizados |

A rodada 68 também validou de verdade no Preview: professor/aluno sintéticos,
sessão/abas/logout, Standard filtros/Monaco/save/refresh/restauração, Education com
feedback existente, health/readiness e PostgreSQL pronto. A nova validação hospedada desta rodada também passou integralmente, conforme a seção Preview acima.

## Limitações operacionais

- Windows está cerca de **+3h** em relação ao HTTP Date do backend. Testes conectados
  anteriores usaram relógio correto só nas páginas Playwright; isso não conserta o
  login comum do Windows. Não reproduzir `-10800000` no Linux sem medir sua hora.
- Render Free pode demorar ao despertar. Verifique health/readiness antes da fala.
- Primeiro teste anterior de sessão falhou na seleção/injeção de erro da atividade;
  teste corrigido exige atividade publicada e aguarda carregamento. Houve 429 em
  logins concorrentes/relógio incorreto; repetição sequencial alinhada passou.
- Nenhum novo ciclo hospedado de criar/publicar atividade, enviar e avaliar
  Education será executado por padrão neste encerramento. A regressão lê dados e
  feedback existentes, preservando autorização. Declare esse escopo.
- Gate backend Windows de certificado 23 PASS/1 FAIL é histórico de 65; não foi
  corrigido nem reexecutado aqui. Não alegar todos os gates backend verdes.
- Tamanho do bundle Monaco segue pendência; editor acessível permanece disponível.
- Home `/home` é Activity Center; `/dashboard` abre Biblioteca. Não restaurar
  a antiga home mista nem o hub de três links.

## O que funciona de fato e o que é demonstração

| Área | Capacidade e limite |
| --- | --- |
| Landing `/`, `/pratica`, `/ensino` | Páginas reais do produto, sem API para mera visita. Preview inteiro permanece protegido pela Vercel. |
| Conta | Supabase Auth e sessão compartilhada real entre Standard/Education e abas na mesma origem; permissões vêm do backend. |
| Standard | Catálogo/Coleções, busca/filtros, Monaco/textarea, rascunho por conta/versão/linguagem com revisão; não executa, aprova nem conclui código. |
| Education | Turmas/matrículas, autoria/publicação, entrega e avaliação humana existentes; aluno não recebe ações de professor. Rascunho pessoal não é entrega institucional. |
| Arena | Simulação local de confirmação/preparação/editor/encerramento; sem matchmaking online, judge, rating, cronômetro ou vencedor. |
| Comunidade | Pergunta/resposta/útil com duas identidades fictícias locais; sem rede social conectada, posts ou participantes reais. |
| Demo `?mode=preview` | Dados explicitamente fictícios, separados de Auth/API. Standard/discussões locais; Education em memória reinicia ao refresh. |

## Checklist de apresentação — aproximadamente cinco minutos

1. **Landing (20s):** `/`; apresente as áreas, sem confundir proteção Vercel com login DevLeague.
2. **Conta e Home (35s):** login adulto sintético, Activity Center e switcher Education.
3. **Biblioteca/Monaco (50s):** busca, filtro, problema, exemplos e edição; mostrar fallback se necessário.
4. **Rascunho (30s):** salvar, voltar, retomar e refresh; dizer se persistência é API ou local demo.
5. **Education (95s):** professor vê turma/autoria/rubrica/fila; aluno vê requisitos/entrega/feedback. Use contas separadas autorizadas ou anuncie papéis fictícios da demo. Para a fala, prefira atividade/feedback já preparados.
6. **Arena (30s):** preparação → Monaco → encerrar; anunciar simulação sem disputa online.
7. **Comunidade (40s):** pergunta sintética, outra identidade responde, autora marca útil. Anunciar armazenamento somente local.

Textos originais de discussão e procedimento sem contas reais: [69](69_PRESENTATION_DEMO_DATA.md).
Não criar posts sintéticos em contas reais nem transportar seu storage Auth para a demo.

## Retomada em casa

Worktree permanente: **`~/.codes/NERDFUDIDO/devleague-standard`**. Reutilize-o.
Os comandos completos e a alternativa segura para checkout sujo/divergente estão
no início de [47](47_CROSS_DEVICE_SETUP.md). Confirme a hora no Linux com `date -u`.
Não precisa deste Windows ligado para usar GitHub, Vercel, Render ou Supabase.

Variáveis públicas do frontend: `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_API_BASE_URL`, `VITE_AUTH_FIXTURE_MODE`.
Proxy de desenvolvimento: `PI_API_PROXY_TARGET`. Veja
`apps/web-vite/public-config.example`; preserve a configuração privada existente.
`VITE_AUTH_FIXTURE_MODE` deve permanecer desativado no ambiente conectado real.
Somente URL/chave pública autorizada podem ir no frontend; nunca service-role,
senha de banco, JWT privado ou segredo administrativo.

Contas de teste, somente se já autorizadas e disponíveis em casa:
`~/.config/devleague/hosted-pilot-accounts.env`, nomes `TEST_TEACHER_EMAIL`,
`TEST_TEACHER_PASSWORD`, `TEST_STUDENT_EMAIL`, `TEST_STUDENT_PASSWORD`.
Não imprimir, versionar ou projetar o arquivo. Sem ele, usar demo e registrar skip.

## Preview, acesso e fallback

**Fallback anterior preservado:**
https://dev-league-av77rhel2-otavio-moury-s-projects.vercel.app/home
(`d26f19e`, READY e verificado na rodada 68).

O novo Preview foi vinculado ao commit desta sincronização, mantendo plano Hobby
e deployment protection. Acesse com conta Vercel autorizada ou conector Vercel do
ChatGPT. Nunca publicar URL temporária de acesso, senha, bypass ou token.
Não remover nem promover o fallback; não fazer redeploy do backend.

Fallback offline em casa: Vite iniciado em `http://127.0.0.1:5173/home?mode=preview`;
outras abas para Arena/Comunidade/Education com `?mode=preview`. Assets, fontes e
Monaco são locais. Não recarregue Education entre envio/revisão demonstrativos.

## O que permanece exclusivamente neste Windows

Somente configuração privada, contas autorizadas se disponíveis aqui, caches,
dependências instaladas, processos locais e arquivos de diagnóstico não essenciais
em `output/`. Código, SVGs, screenshots necessárias, testes, documentação e memória
estão no Git remoto. Os originais visuais necessários também foram arquivados em
`docs/design/standard-activity-center/`. Não precisa resgatar Downloads para retomar.

Desligar encerra Vite e limpa dados não salvos em memória. Antes de sair, salve
qualquer código digitado manualmente ainda pendente; os testes usam contextos
descartáveis. Não exclua arquivos nem ferramentas deste Windows.

## Prioridade antes de 11/12

Confirmar horário Linux, ensaiar o roteiro com o Preview protegido e deixar fallback
Vite demo pronto. Conferir acesso das contas sintéticas e feedback existente.
Não refazer design, adicionar features, alterar permissões ou realizar infraestrutura.

## Resultado final de encerramento

**Aprovados:** 66 unitários (0 falhas/0 skips), lint, build, diff-check, suíte demo hospedada, suíte conectada hospedada e assets/API/readiness/proteção. **Falhas nesta rodada: nenhuma.** Aviso de bundle grande permanece. **Não executados:** execução no Linux doméstico, novas escritas de atividade/entrega/avaliação Education, gates backend e correção/login nativo do relógio Windows. Não confundir esses limites com os testes unitários, que tiveram zero skips.

O commit documental final mantém exatamente o código implantado de `b99e4b3`; compare `git diff b99e4b3 HEAD -- apps packages pnpm-lock.yaml vercel.json render.yaml`. A confirmação final de HEAD local=remoto é feita após o push. Todo material não sensível necessário está remoto; é seguro desligar após salvar eventuais textos manuais ainda não persistidos no navegador. Desligar apenas encerra o Vite local; Preview e API não dependem deste computador.
