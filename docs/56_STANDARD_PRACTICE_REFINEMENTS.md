# 56 — Standard: retomada, estados e navegação de prática

09/12/2026. Incremento iniciado após o [aceite Standard hospedado](55_STANDARD_HOSTED_ACCEPTANCE.md).
Frontend **validado localmente com Supabase/Render reais; ainda não implantado**.
O Preview de 55 continua sendo o artefato anterior, cujo aceite já foi concluído.

## Escopo e implementação

RF-PROBLEM-001/002/003, RF-PRACTICE-003 e RF-EDITOR-001, dentro do ADR-011.
JavaScript ES modules, React, Vite, Monaco e o cliente HTTP existente preservados.
Nenhuma alteração de backend, contrato, dependência, migration, Education ou hosting.

- Dashboard retoma o rascunho real com sua linguagem, ou edição pendente da sessão.
  A lista informa quantidade de rascunhos/desafios sem tratá-los como resolvidos.
  Sugestões priorizam desafios sem rascunho; não se inventa conclusão ou competência.
- Catálogo distingue **Sem rascunho**, **Rascunho na conta** e **Rascunho nesta sessão**.
  Filtro Com/Sem rascunho combina com busca, tema e dificuldade, refletido no URL.
  Linguagem do rascunho aparece na linha e no link de retomada.
- Se só a consulta de metadados falhar, o catálogo real permanece disponível. A UI
  informa **Rascunhos indisponíveis**, desabilita esse filtro e oferece atualização;
  falha não é apresentada como ausência de rascunhos. Não há fallback para fixtures.
- Loading com espaço reservado e mensagem; vazios e falhas mantêm ações de retorno/
  retry. PUT nunca é repetido automaticamente. As mensagens conservam a distinção
  entre persistência confirmada e texto mantido somente nesta sessão.
- Sincronização identifica estado inicial, pendente, salvando, salvo, offline e erro.
  Save confirmado mostra data/hora da última sincronização. A cor acompanha texto;
  não é o único sinal. Salvar continua sem marcar o desafio como resolvido.
- Navegação mobile Enunciado/Editor mantém componentes montados, usa controles
  sticky e transfere foco ao título da seção. Há aria-controls, alvos de toque,
  foco visível e scroll margin. O editor mantém a saída por Tab já existente.

`practice-workspace.js` mantém sessões **em memória de uma conta**, com chaves por
versão/linguagem. Navegação dentro de Standard, histórico e troca de linguagem
conservam código pendente. Rascunhos limpos são recarregados do servidor quando
reabertos; edições locais não são substituídas. Saves pendentes continuam na sessão
correta, com a proteção anterior para digitação durante a requisição.

A área assina apenas o booleano de alterações pendentes para os guards, evitando
renderizar todo o catálogo a cada tecla. O editor assina seu próprio estado. Ao
sair de Standard, trocar modo ou sair da conta, descarte ainda requer confirmação.
A memória é descartada ao desmontar a conta e respostas antigas não a repovoam.
O guard global também protege recarga quando o código pendente está em outra tela
interna, como o dashboard. O router apenas passou a informar o destino no evento
cancelável existente; rotas Education e legado não foram substituídas.

## Direção visual

Componentes inspecionados/reutilizados: Dashboard, Catalog, ChallengeList, Workspace,
RemoteEditor e CodeEditor. Preservados canvas #0a0a0a, superfícies carvão, #b11226,
Switzer local e marca SVG original. A hierarquia continua centrada no desafio de
retomada; separadores da lista comunicam cada problema e seus metadados, sem novas
métricas de desempenho. Nenhuma animação ou biblioteca visual adicionada.
Skills frontend-design, ui-ux-pro-max e checklist React consultados; busca local
sobre preservação de alterações e recuperação de erro aplicada à navegação. As
recomendações foram subordinadas aos tokens e componentes do projeto.

## Validação e evidências

`standard-frontend-real-smoke.mjs`: **PASS** em Chromium, frontend
http://127.0.0.1:5174 e backend Render/Supabase reais. Não usa emissor sintético ou
fixtures de catálogo. Não é evidência de deploy desse frontend.

Cobertura:

- Retomada com linguagem e quatro desafios reais; filtros com/sem rascunho, URL,
  busca sem resultados e limpeza.
- Edição pendente conservada ao voltar ao catálogo/dashboard, reabrir, trocar
  linguagem e navegar back/forward. Cancelamento do beforeunload nativo mantém
  texto inclusive quando o editor está fora da tela atual.
- Falha de rede offline mantém source; retry explícito confirma a persistência.
- Monaco real recebe edição em 320 px, alternância de painel preserva texto e
  move foco aos títulos. Check adicional de geometria confirmou título focado
  abaixo dos controles sticky. 320/768/1440 sem overflow, capturas inspecionadas.
- Somente para o caso de indisponibilidade parcial, requisição de metadados foi
  abortada deliberadamente no transporte. Catálogo veio da API real; nenhuma
  resposta foi fabricada. Retry remove a falha e recupera os metadados reais.
- Logout com descarte confirmado elimina memória anterior; a próxima conta não
  recupera o source privado pendente. Zero pageerrors.

As primeiras execuções do smoke detectaram seleção ambígua de um option oculto e
label de select; o seletor da lista foi delimitado e o filtro recebeu aria-label.
Outra execução excedeu a espera padrão de 5s durante navegação; a espera explícita
passou para 30s e a execução final, sem edição concorrente do app, passou completa.
Não se atribui essa falha intermediária a uma causa de infraestrutura não comprovada.

Verificações locais finais:

| Verificação | Resultado |
| --- | --- |
| `pnpm --filter @devleague/web-vite test` | 31 PASS; 3 novos casos de sessão/conta/versão/navegação/save |
| `pnpm --filter @devleague/web-vite build` | PASS; aviso conhecido de chunks Monaco >500 kB |
| `pnpm lint` | PASS após remover cópia temporária de smoke gerada na sessão anterior |
| ESLint explícito recomendado JS/Node/browser nos scripts alterados/novos | PASS |
| `node --check` nos scripts alterados/novos | PASS |
| `node apps/web-vite/scripts/standard-browser-smoke.mjs` | PASS, demonstração local separada, inclusive falhas/storage/Monaco/teclado |
| Education product smoke local | PASS; cópia temporária usa Chromium instalado no lugar do Chrome ausente e é removida ao terminar |
| Standard e Education hospedados | PASS no artefato anterior, casos e relatórios em 55 |
| `git diff --check` e inspeção de secrets | PASS antes do commit |

O smoke sintético `standard-connected-smoke.mjs` foi atualizado para a navegação
que conserva texto, em vez do descarte interno anterior. Sua execução integral com
PostgreSQL descartável não foi feita nesta sessão; os novos comportamentos passaram
pelo smoke contra API/Supabase reais e pelos testes unitários. Integração descartável
PostgreSQL/Redis: NÃO EXECUTADA. Backend não foi modificado; os 83 testes API da
recuperação anterior não foram recontados como nova execução. As três falhas
competitivas históricas permanecem fora do escopo e não foram reexecutadas.

Relatório e capturas sanitizadas: `docs/assets/standard-refinements/`.
Máscara magenta nas capturas oculta o identificador da conta, sem alterar a UI.

## Operação e limitações

Para repetir o smoke do frontend novo, inicie o Vite em 127.0.0.1:5174, com as
variáveis públicas do Supabase de desenvolvimento e
PI_API_PROXY_TARGET=https://devleague-api-pilot.onrender.com. Depois:

```sh
TEST_FRONTEND_ORIGIN=http://127.0.0.1:5174 \
HOSTED_ACCOUNTS_FILE=/home/otavionotfound/.config/devleague/hosted-pilot-accounts.env \
  node scripts/standard-frontend-real-smoke.mjs
```

O script recusa outros alvos; lê credenciais do arquivo privado e escreve somente
rascunhos sintéticos dessas contas pela API. Não pede chave administrativa.

Para disponibilizar os refinamentos remotamente, publicar **somente um novo Vercel
Preview** da branch e verificar nele os casos alterados. Não é necessário deploy
Render, migration ou configuração remota. Nenhum deploy foi solicitado/executado
nesta entrega. Push não comprova publicação; não promover produção.

Texto não salvo permanece apenas na memória da área Standard até confirmação de
save. Fechar/recarregar com descarte confirmado ou sair da área elimina essa memória.
Não há fila offline, backup em localStorage, merge automático, histórico de versões,
execução, ranking, streak ou conclusão automática. Firefox foi usado no aceite do
artefato hospedado anterior; o incremento novo foi verificado em Chromium. Safari e
leitor de tela não foram testados. A API continua sendo a autoridade de persistência.

Atualização de publicação: os mesmos refinamentos foram verificados no Preview
protegido de 4a1008c. Consulte [handoff para o curso e marco Standard](57_STANDARD_COURSE_HANDOFF.md).
A indicação de frontend ainda local acima descreve o estado anterior a esse handoff.
