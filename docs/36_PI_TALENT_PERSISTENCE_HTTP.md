# 36 — Talent persistente no piloto local

Implementa PI-TAL-001 e PI-SEC-001 sob ADR-011. Escopo exclusivo: empresas fictícias,
contas adultas sintéticas, consentimento por avaliação e feedback humano. Sem
contratação real, nota universal, uso de rating, contato externo ou execução de código.
A separação entre Assessment e Match/Rating permanece física e conceitual.

## Dados e autorização

A migration aditiva `0015_talent_pilot.sql` cria company, reviewer, assessment,
invitation, consent, submission e feedback em `devleague`. IDs internos referenciam
`app_user`, sem copiar e-mail ou dados de currículo. Chaves compostas amarram cada
registro à empresa/avaliação/candidato. Índices atendem reviewer e convites por
usuário. PUBLIC não recebe privilégios. Frontend usa somente HTTP.

Toda operação verifica conta ativa no servidor; o serviço resolve o principal JWT
para a identidade interna e exige os aceites/18+. Criação de empresa vincula somente
seu criador como revisor. Revisor precisa do vínculo efetivo naquela empresa.
Candidato precisa de convite explícito para a avaliação publicada. Entrega deriva
sempre da sessão; não aceita outro candidateId no corpo. Consentimento vigente é
verificado em submissão, revisão, publicação e leitura de resultados. Locks
transacionais de consentimento serializam revogação versus processamento.
Uma entrega por candidato e avaliação é protegida por chave primária.

Feedback em rascunho é privado para revisores da empresa. Feedback publicado é
visível somente ao candidato autorizado e com consentimento vigente. Uma vez
publicado, não pode ser editado pelo store. Revogar bloqueia novos envios e
processamento e oculta entrega/feedback nas projeções; não apaga registros do
banco durante a recuperação. Ao fim do piloto o operador descarta o banco efêmero
inteiro ou faz descarte controlado dos IDs sintéticos. Não há logs de source,
feedback, JWT ou dados de contato. Nenhum consentimento autoriza oportunidades
profissionais; esse produto continua fora do recorte.

## Contratos

Base `C=/api/v1/talent/companies`, `A=C/{companyId}/assessments/{assessmentId}`.
Todas as rotas exigem Bearer JWT. Em produção o piloto responde 404 antes do JWT.
A validação exata de UUIDs/texto/campos reutiliza os validadores do monólito.
Erros de negócio são TALENT_ACCESS_DENIED (404), TALENT_CONFLICT (409) e
TALENT_INVALID_TEXT (400); consentimento inválido retorna TALENT_INVALID_CONSENT.
Campos/UUIDs inválidos compartilham códigos dos validadores Education (400).
Envelope e X-Request-Id são os contratos existentes. Leituras usam no-store.

| Método e rota | Corpo | Sucesso |
| --- | --- | --- |
| GET /talent/workspace | — | companies/assessments do revisor e invitations da própria conta |
| POST C | `{name}` | 201, `{companyId,name}` |
| POST C/{companyId}/assessments | `{title,instructions,criteria}` | 201, assessment em rascunho |
| PUT A/publication | `{}` | assessment publicado; repetição preserva a data |
| PUT A/invitations/{candidateId} | `{}` | 204; convite idempotente, sem mensagem externa |
| PUT A/consent | `{allowed:boolean}` | consentimento da própria sessão e updatedAt |
| GET A | — | `{assessment,allowed,submission,feedback}` da própria sessão |
| POST A/submissions | `{body}` | 201; entrega única, repetição recebe 409 |
| GET A/submissions | — | entregas com consentimento vigente; só revisor da empresa |
| PUT A/submissions/{candidateId}/feedback | `{body}` | rascunho de feedback |
| PUT A/submissions/{candidateId}/feedback/publication | `{}` | feedback publicado, idempotente |

Limites: nome/título 160, orientações/feedback 10.000, critérios 3.000 e solução
20.000 pontos de código. Não há pontuação automática. O piloto é pequeno e suas
listas são inteiras, sem paginação; produção/escala exigem outro gate.

## Upgrade, impacto e rollback

0015 não altera 0014 nem Arena. Não faz backfill, não habilita competição e não
reescreve backend TypeScript (mantido como transição para proteger o prazo).
Aplicar pelo migrador versionado existente em banco descartável. Operacionalmente,
reverter primeiro os consumidores/controller e manter tabelas aditivas é rollback
sem perda de dados. Remoção física não é automática: só pelo operador após backup
e descarte autorizado, em ordem feedback → submission → consent → invitation →
assessment → reviewer → company, e ledger da migration na mesma transação.
Não executar esse descarte no banco original ou em produção.

## Interface e evidência

`/talent` distingue ambiente conectado e prévia em memória. No modo conectado:
empresa cria avaliação/publica/convida; candidato consente/envia; empresa revisa e
publica; candidato consulta resultado e pode revogar. Reload recupera a API.
Monaco é opcional/lazy, com alternativa textarea e sem execução. Fixture de JWT
local é identificada na UI e não modifica o verificador de produção.

Testes PostgreSQL cobrem tenant/ID conhecido, candidato sem convite/consentimento,
unicidade concorrente, feedback privado/liberado, revogação e projeções de workspace.
Smokes HTTP e browser cobrem a jornada persistida com identidades separadas,
recarga, acesso cruzado e revogação. Comandos e resultados consolidados estão em
[35 — Recuperação](35_PI_RECOVERY_2026_12_08.md). Supabase hospedado continua
UNEXECUTED; as evidências são locais com JWKS ES256 de teste e banco descartável.

Evidência de migration: bancos novos sem ledger e em exatamente 0013 executaram
10 testes cada (Education + Talent). Outro banco novo em exatamente 0014 executou
4 testes Talent após aplicar 0015; identidade sentinela preservada. Total: 24 PASS
nesses três cenários, sem skips. Arquivos que compartilham o banco executam
sequencialmente; as operações concorrentes dentro dos testes permanecem simultâneas.
