# 31 — Fundação do frontend do PI

O incremento DLB-7 implementa a primeira etapa do [ADR-011](16_DECISOES_ARQUITETURAIS.md#adr-011--escopo-acadêmico-do-pi-e-frontend-paralelo) e do [escopo do PI](30_PI_MVP_SCOPE.md). O pacote `@devleague/web-vite` usa JavaScript ES modules, React 19 e Vite 7 com o suporte nativo a JSX e as fontes Switzer do frontend original. O Vite serve as rotas diretas em modo SPA. A navegação interna usa links e o histórico do navegador.

## Executar localmente

Use Node.js 24+ e pnpm 11.16+. Na raiz, com as dependências instaladas:

```bash
pnpm dev:pi
pnpm build:pi
pnpm --filter @devleague/web-vite test
pnpm lint
```

Abra `http://localhost:5173/education`. Para disponibilizar o destino da Arena, execute `pnpm dev:web` em outro terminal. O endereço padrão é `http://localhost:3000`. Para usar outro endereço público do frontend original, passe `VITE_LEGACY_WEB_URL` no processo de dev ou build. O app aceita URLs HTTP ou HTTPS e usa a opção local quando o valor é inválido.

## Estado do incremento

| Estado | Capacidade |
|---|---|
| Implementado | Navegação entre Education, Talent, Desenvolvedores e Arena, com link para o frontend original. |
| Prévia sintética | Em Education, crie uma turma como Professor. O aluno de teste já fica vinculado. Crie um rascunho e publique a atividade. Troque para Aluno, envie uma resposta, volte para Professor e salve e publique o feedback manual. Como Aluno, confira o feedback. O rascunho fica visível somente no perfil Professor. |
| Pendente | Education persistente (PI-EDU-001), Talent (PI-TAL-001), quickstart e playground simulado (PI-API-001), autorização por identidade e tenant (PI-SEC-001) e regressão integral da Arena e do fallback (PI-ARENA-001). |

O estado de Education vive na raiz React e passa por transições puras em `src/education.js`. Os perfis são controles da prévia. Use conteúdo fictício. A troca de página no mesmo app preserva os registros em memória. O botão **Reiniciar prévia** pede confirmação e recarregar descarta os dados. A prévia funciona sem sessão, armazenamento do navegador ou chamadas de API.

## Evidências desta execução

| Verificação | Resultado |
|---|---|
| `node --test --test-isolation=none apps/web-vite/src/education.test.js` | Passou. Três testes cobriram validação e publicação da atividade, autoria e unicidade da entrega e visibilidade do feedback. |
| `pnpm --config.verify-deps-before-run=false run build:pi` | Passou com dependências locais reutilizadas. O build inclui as três fontes Switzer. |
| `pnpm --config.verify-deps-before-run=false run lint` | Passou após vincular as dependências locais dos pacotes existentes. O override limitado a `apps/web-vite` permite JS e JSX e mantém o lint tipado no restante do repositório. |
| `git diff --check` | Passou. |
| Contraste dos tokens de texto | Os 12 pares de primeiro e segundo plano avaliados atingiram 4,5:1. |
| Chromium via Playwright | A inicialização falhou com `shutdown: Operation not permitted`. A jornada, os diálogos, o histórico e os tamanhos de tela de 320, 768 e 1440 px ficaram sem verificação no navegador. |

O pnpm gerou a entrada de `apps/web-vite` no lockfile. A instalação completa ficou pendente. O store padrão retornou `ERR_SQLITE_ERROR: unable to open database file`. Com store no worktree, a verificação de políticas do lockfile tentou consultar metadados do registro apesar do modo offline. A consulta encontrou `EAI_AGAIN` e o comando foi interrompido. Em um ambiente autorizado com acesso ao store e aos metadados, o coordenador pode executar `pnpm install --frozen-lockfile` e repetir os checks com a instalação normal.

## Próxima fatia persistente

Implemente PI-EDU-001 no monólito NestJS com PostgreSQL. Crie turma, matrícula do aluno sintético adulto, atividade de texto, entrega e publicação manual do feedback. Use sessões de professor e aluno distintas e aplique autorização por vínculo, recurso e tenant no servidor em cada leitura e escrita. Verifique recuperação pela API após recarregar, acesso cruzado negado em dois tenants e feedback privado até a publicação.
