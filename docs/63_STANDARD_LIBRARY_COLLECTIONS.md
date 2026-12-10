# 63 — Biblioteca Standard e coleções por tema

10/12/2026. Base verificada `c2bc38a`, implementação anterior `202bc56`, branch
`feat/standard-practice`, worktree `devleague-standard`, inicialmente limpo.
Escopo: RF-PRACTICE-003, RF-EDITOR-001, PI-SEC-001 e continuidade PI-EDU-001.

## Decisão vigente

A correção explícita do usuário substitui o **hub e os tiles de Standard** do
documento 62. Standard abre diretamente na Biblioteca compacta. São rejeitados
hub editorial, banner de desafio destacado, grade de cursos, números gigantes,
mockups brilhantes de cliente de jogo e landing repetida dentro da aplicação.
A separação Standard/Education do documento 62 continua válida.

Biblioteca é uma lista de desafios com título, até dois temas, dificuldade,
estado do rascunho e Abrir/Retomar. Linguagem aparece junto ao rascunho somente
quando ajuda a identificar a retomada. Não repetir todas as linguagens por linha.
Retomada curta existe somente com rascunhos reais. Busca, tema, dificuldade e
rascunhos combinam filtros; query preservada no refresh e atualizada na navegação.

Coleções são grupos de temas do catálogo integral, com descrição curta, símbolo
SVG original, quantidade e link para a mesma Biblioteca filtrada. Não são trilhas,
níveis, currículo, pré-requisitos, domínio ou conclusão. Não criar grupo vazio.
Contagens usam o catálogo completo carregado pelo adapter paginado existente;
desafio com vários temas pertence a vários grupos. Não agregar rascunhos como
se fossem desafios. Não introduzir métricas sem funcionalidade real.

## Composição e arquitetura

- `/practice`, `/home` e `/dashboard`: Biblioteca (aliases preservados).
- `/collections`: Coleções, com retorno autenticado e refresh pela mesma SPA.
- `/practice?draft=with`: Meus rascunhos; cada retomada mantém desafio/linguagem.
- `/practice/:id`: editor existente, Monaco/fallback/linguagem/save/conflito.
- `/education`: workspace preservado; conta/sessão/switcher compartilhados.
- `/`: landing pública separada e preservada.

Tokens: canvas #0a0a0a, superfícies #161618/#19191c, separadores #333337,
texto secundário #b4b4bc, ação principal #b11226, Switzer local e marca original.
Linhas alternam superfícies discretamente e têm hover/pressed/foco, sem elevação.
Coleções usam símbolos pequenos e campos alinhados, sem montanhas, arte de quests,
fluxogramas decorativos ou banners. Educação não recebe novos estilos de conteúdo.
Nenhuma dependência, TypeScript frontend, Next.js, contrato, banco ou backend novo.

Skills: frontend-design, ui-ux-pro-max, webapp-testing, checklist React e deploy
Vercel. A busca UX de densidade 9 recomendou app shell/tabela, aplicados ao fluxo;
fontes Inter, paleta verde e glow sugeridos foram descartados por contrariar a marca.

## Referências e revisão visual

As duas referências foram localizadas e inspecionadas em `Downloads/Sem título.webp`
e `Downloads/Sem título2.webp`, após o usuário indicar os arquivos. A primeira
orientou densidade/alinhamento da lista; a segunda, reconhecimento dos grupos.
Não foram copiados montanhas, arte, ícones, promoções, níveis ou progressão.
O screenshot anterior `docs/assets/products/standard-catalog-after.png` também
foi inspecionado para comparação.

A inspeção das capturas reais corrigiu a primeira implementação:
- linhas reduzidas para cerca de 72px no desktop;
- busca sempre visível no mobile; filtros secundários em botão com estado expandido;
- filtro ativo indicado no botão; mesma query/semântica no desktop e mobile;
- correção de seletor de layout para não expandir a dificuldade em 1024px;
- acesso a Education no menu mobile;
- restauração das regras responsivas compartilhadas de Education removidas junto
  ao CSS antigo. A regressão detectou overflow, que foi corrigido antes do aceite.

## Verificação executada

| Comando/verificação | Resultado |
| --- | --- |
| `pnpm --filter @devleague/web-vite test` | **49 PASS**, 0 FAIL, 0 SKIP; inclui grupos/links/contagens paginadas/rotas |
| `pnpm exec eslint apps/web-vite/src --max-warnings=0` | **PASS** |
| `pnpm --filter @devleague/web-vite build` | **PASS**; aviso existente de chunks Monaco >500 kB |
| `git diff --check` e `node --check` nos smokes alterados/novos | **PASS** |
| `node scripts/library-browser-smoke.mjs` | **PASS real**: login com destino Coleções, refresh, todos os links/contagens, busca+dificuldade, com/sem rascunho, vazio, cinco larguras, Enter e Education |
| `node scripts/library-states-smoke.mjs` | **PASS**, simulações HTTP identificadas: loading, erro/retry, rascunhos indisponíveis e catálogo/coleções vazios; filtros 390/320 e troca mobile com sessão real; demo isolada sem rascunhos |
| `RUN_SITE_DRAFT_WRITE=true node scripts/site-session-browser-smoke.mjs` | **PASS real**: professor/aluno, deep links/query, sessão, refresh/nova aba/logout, Monaco, retomada pendente, saída cancelada, save/refresh/restauração do texto sintético original, Education/papéis/contexto/feedback e teclado/Escape |
| `node scripts/product-layout-smoke.mjs` | **PASS real**: Biblioteca/Coleções/editor e Education professor/aluno em 1440/1024/768/390/320; Monaco; zero overflow e zero erros inesperados |
| Health/readiness via frontend local | **200 reais** |

Os testes de paginação usam duas páginas HTTP sintéticas na suíte unitária;
o catálogo hospedado real desta sessão tem quatro desafios e cinco temas. Cada
contagem de coleção real foi comparada com sua Biblioteca filtrada.
Os testes de estado simulados são distintos do aceite real. Não foram criados
novos desafios, turmas ou avaliações para preencher o design.

### Falhas anteriores corrigidas

O sandbox inicial bloqueou Vite (`listen EPERM`) e Chromium (`setsockopt EPERM`);
nenhuma jornada havia sido executada. Após a atualização de permissões do usuário,
Vite/Chromium e os serviços reais funcionaram. O primeiro push pelo terminal também
falhou por DNS nesse ambiente inicial. O helper de credenciais também bloqueou o push posterior. A publicação foi
feita pelo conector GitHub, comparando a árvore completa com o commit local e
sincronizando o checkout depois. Não houve force push.
A primeira regressão de Education encontrou overflow por regra compartilhada;
a versão corrigida passou. Os resultados acima são das execuções posteriores.

### Evidências

Capturas da aplicação real, com conta sintética de desenvolvimento autorizada:

- [Biblioteca](assets/library/library-1440.png)
- [Coleções](assets/library/collections-1440.png)
- [Meus rascunhos / retomada](assets/library/drafts-1440.png)
- [Biblioteca mobile](assets/library/library-390.png)
- [Editor](assets/library/editor-1440.png)
- [Monaco real](assets/library/monaco-1440.png)

Relatórios sanitizados: [verification.json](assets/library/verification.json).
As capturas não são mockups e não incluem estado de autenticação exportado.

## Reprodução e limites

```bash
pnpm --filter @devleague/web-vite dev --host 127.0.0.1
node scripts/library-browser-smoke.mjs
node scripts/library-states-smoke.mjs
RUN_SITE_DRAFT_WRITE=true node scripts/site-session-browser-smoke.mjs
node scripts/product-layout-smoke.mjs
```

Frontend mantido em `http://127.0.0.1:5173/`. Scripts leem configuração privada
existente; não imprima tokens/senhas nem exporte storageState. O smoke de escrita
salva/restaura somente texto Standard sintético. Education é regressão de leitura
com falhas de transporte identificadas, sem nova avaliação ou publicação de nota.

**Não executado:** Safari/Firefox, leitor de tela, expiração natural de token,
novo projeto Education completo e concorrência entre contas no backend. Conflitos
409 e preservação de texto foram revalidados nos testes unitários existentes.
Backend, contratos, gates, main, marcos e configuração privada preservados.
Sem nova infraestrutura ou serviços pagos; Render Free mantém seu possível cold start.

## Publicação e aceite do Preview

- Projeto existente `dev-league-web`, equipe `otavio-moury-s-projects`, sem nova infraestrutura.
- Aplicação publicada: **`13251184c1c0b694eb258ecaec4a863db72db931`**.
- Preview: **https://dev-league-mhs3kss7w-otavio-moury-s-projects.vercel.app/practice**.
- Deployment `dpl_Cgkc7qkBYQweJ7TXa4YDYURNnmwW`, **READY**, origem Git, target Preview, branch/SHA conferidos.
- Build remoto em cerca de 28 segundos. Artefatos JS/CSS comparados por SHA-256 com o build local: **iguais**.
- Health/readiness **200**; sem autenticação Vercel, `/practice` retorna **302**. Proteção mantida.
- `library-browser-smoke.mjs`: **PASS no Preview**, com conta real, cinco larguras e console limpo.
- `site-session-browser-smoke.mjs` com escrita sintética opt-in: **PASS no Preview**, professor/aluno, conta/sessão/refresh/nova aba/logout, Monaco, pendência/retomada/saída cancelada, save/refresh e restauração; Education nas cinco larguras e zero erros inesperados.
- As cinco capturas principais e as capturas 1024/320 acima são agora do Preview testado. Monaco adicional é da validação local com a mesma aplicação.
- Relatório publicado: [preview-verification.json](assets/library/preview-verification.json).
- Primeira tentativa de browser antes do estado READY recebeu 403; a repetição após READY passou. Isso foi uma falha intermediária de acesso, não evidência de fluxo executado.

Reprodução com OIDC temporário restrito à origem exata (sem copiar tokens para comandos):

```bash
TEST_FRONTEND_ORIGIN=https://dev-league-mhs3kss7w-otavio-moury-s-projects.vercel.app \
  LIBRARY_REPORT_DIRECTORY=output/playwright/library-preview \
  npx --yes vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/library-browser-smoke.mjs
npx --yes vercel@68.7.0 env run --project dev-league-web \
  --scope otavio-moury-s-projects -- node scripts/library-artifact-smoke.mjs
```

O commit posterior de handoff atualiza somente documentação, capturas e o teste
de artefato; não muda a aplicação do SHA acima. O Preview imutável acima é o alvo
realmente conferido, independentemente de um build adicional de documentação.
