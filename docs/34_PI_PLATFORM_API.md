# 34 — Platform API no piloto local

DLB-10 implementa o portal de PI-API-001 previsto no [escopo do PI](30_PI_MVP_SCOPE.md#critérios-de-aceite) e no [ADR-011](16_DECISOES_ARQUITETURAIS.md#adr-011--escopo-acadêmico-do-pi-e-frontend-paralelo). O playground é uma simulação para dados sintéticos. A API pública externa de execução fica para uma etapa futura.

## Iniciar o portal

Na raiz do worktree, com Node.js 24+, pnpm 11.16.0 e as dependências locais já disponíveis:

```bash
pnpm --config.verify-deps-before-run=false run dev:pi
```

Abra [Desenvolvedores no Vite](http://localhost:5173/developers). Os cenários de saúde e perfil sem sessão exibem fixtures determinísticas. Alterar o cenário ou o texto limpa o resultado anterior. O código digitado aparece como texto na prévia. A simulação não executa, armazena nem encaminha o conteúdo.

## Consultar a API real

Para o quickstart, use outro terminal na raiz. Os dois casos abaixo dispensam PostgreSQL, Redis e credenciais. O processo NestJS usa a porta 3001 e escuta em todas as interfaces por padrão. Use um ambiente de desenvolvimento isolado e acesse pelo loopback.

```bash
pnpm --config.verify-deps-before-run=false --filter @devleague/api... run build
env -u DATABASE_URL -u REDIS_URL PORT=3001 \
  MATCH_LIFECYCLE_ENABLED=false MATCHMAKING_ENABLED=false \
  COMPETITIVE_EXECUTION_ENABLED=false RANKED_MATCHMAKING_ENABLED=false \
  node apps/api/dist/main.js
```

Copie o exemplo JavaScript da seção **Quickstart · API real** para `quickstart.mjs` e execute `node quickstart.mjs`. O exemplo roda no Node.js para usar o contrato HTTP diretamente. O playground continua disponível com a API desligada. O [OpenAPI local](http://localhost:3001/api/docs) é servido pelo próprio NestJS.

| Requisição, sem corpo | Resposta esperada |
|---|---|
| `GET /api/v1/health` com `X-Request-Id: pi-api-001` | `200 OK` com `{"status":"ok","service":"devleague-api"}`. Indica que o processo responde. |
| `GET /api/v1/me` com `X-Request-Id: pi-api-001` e sem `Authorization` | `401 Unauthorized` com `{"error":{"code":"UNAUTHORIZED","message":"Bearer token ausente ou inválido.","requestId":"pi-api-001","retryable":false}}`. |

O servidor devolve `X-Request-Id` nos dois casos. No erro, o mesmo identificador aparece em `error.requestId`. Leia `error.code` para tomar decisões, `error.message` para diagnóstico e `error.retryable` como indicação do servidor. O campo `error.details` pode estar presente em outros erros. A ausência de resposta HTTP, por exemplo quando o processo está desligado, faz `fetch` rejeitar a promessa. Consulte os [contratos HTTP](09_API_SPEC.md#2-envelope-de-erro) para os demais casos.

A rota `GET /api/v1/health/ready` verifica o PostgreSQL e devolve `503` quando indisponível. Em `GET /api/v1/me`, o guard valida o Bearer JWT e o servidor resolve o perfil pela identidade autenticada. Os recursos autenticados continuam sujeitos à autorização do servidor. O playground oferece apenas os dois cenários da tabela.

Para a Arena, rode `pnpm dev:web` em outro terminal e, no Vite, abra **Arena → Abrir frontend da Arena**. O fallback aponta por padrão para `http://localhost:3000`.

## Roteiro de aceite

1. Abra `/developers` diretamente e pelo menu principal. Use Voltar e Avançar entre Education, Talent, Desenvolvedores e Arena. Confira o foco no conteúdo após a troca de rota e o destino da Arena.
2. Com `Tab` e `Shift+Tab`, percorra o link de salto, a navegação e os controles do playground. Acione **Simular requisição** com o teclado e confira o resumo do resultado e o foco visível.
3. Simule cada cenário duas vezes e compare os resultados com o quickstart. Digite `<strong data-preview>Texto literal</strong>` no campo opcional. O texto deve aparecer com a marcação visível, sem virar elemento HTML e sem mudar a resposta. Com a API desligada, confira que nenhuma requisição é gerada ao simular.
4. Confira os controles e as quebras dos blocos de código em 320, 768 e 1440 px, inclusive com um texto longo sem espaços. Repita com redução de movimento habilitada.

## Evidências de DLB-10

Ambiente de validação com Node.js 26.13.0 e pnpm 11.16.0.

| Verificação | Resultado |
|---|---|
| `node --test --test-isolation=none apps/web-vite/src/*.test.js` | 6 testes passaram. Inclui o fluxo prévio de Education, as duas fixtures e a preservação literal do texto inserido no modelo do playground. |
| `pnpm --config.verify-deps-before-run=false run build:pi` e `pnpm --config.verify-deps-before-run=false run lint` | Passaram. |
| `pnpm --config.verify-deps-before-run=false --filter @devleague/api... run build` e `pnpm --config.verify-deps-before-run=false --filter @devleague/api... run typecheck` | Passaram. |
| `pnpm --config.verify-deps-before-run=false run test` | Passou com `TMPDIR` dentro do worktree e URLs de teste ausentes. Inclui as suítes unitárias existentes da Arena e do fallback. |
| Comparação em memória com o NestJS compilado | O controller de saúde e o envelope produzido pelo middleware, guard JWT e filtro global coincidiram com as fixtures. Sem tráfego HTTP. |
| Quickstart JavaScript | A sintaxe passou em `node --input-type=module --check`. A inicialização local da API falhou com `listen EPERM`, então as requisições reais do exemplo ficaram pendentes. |
| `pnpm --config.verify-deps-before-run=false run test:integration` | 16 testes PostgreSQL e 1 Redis foram ignorados. Nenhum serviço descartável estava disponível. |
| Playwright com Chromium headless | O processo encerrou com `shutdown: Operation not permitted`. Navegação, foco, teclado, layout em navegador, injeção no DOM e acesso ao fallback pelo navegador ficaram pendentes. |
| Contraste dos tokens do portal | Verificação pelos valores de CSS. Os pares de texto avaliados ficaram entre 6,23:1 e 17,72:1. O anel de foco atingiu 8,96:1 sobre a superfície. |
| `git diff --check` | Passou. |

O pacote Vite usa JavaScript e não define um script de typecheck próprio. Este incremento dispensa migrations e novas dependências.
