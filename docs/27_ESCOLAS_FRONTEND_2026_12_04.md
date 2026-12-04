# 27 — Frontend demonstrativo de escolas

## Escopo

Primeiro incremento Education autorizado em 04/12/2026, sobre o frontend Next.js
existente. A rota pública `/schools` permite explorar a visão do professor sem
autenticação institucional. Participantes e indicadores são sintéticos.
Turmas e rascunhos novos ficam em memória: sair da página ou recarregar descarta
as alterações. Não inserir dados pessoais.

## Critérios

- **EDU-UI-001:** acessar `/schools` diretamente, com aviso de demonstração.
- **EDU-UI-002:** buscar e selecionar turmas; apresentar busca sem resultado.
- **EDU-UI-003:** criar turma, validar nome duplicado e mostrar estado vazio.
- **EDU-UI-004:** criar rascunho de atividade com prazo, orientações e exercício demonstrativo.
- **EDU-UI-005:** mostrar progresso agregado fictício, sem registros de alunos.
- **EDU-UI-006:** acessar pela navegação, operar por teclado e manter layout desde 320 px.

Estes IDs descrevem o protótipo, não requisitos da V0.1 competitiva. Referências:
`future/EDUCATION.md`, ADR-001/005/007, RNF-PRIV-002/007/008,
RNF-A11Y-001/002/004 e RNF-UX-001/002.

## Limites

Sem tabelas, endpoints, novas dependências, configuração de produção, convites,
matrículas, publicação, autograding ou notas oficiais. Educação não reutiliza
Match como atividade nem Rating como nota. Autenticação e regras competitivas
existentes permanecem inalteradas. Os gates de segmento, autorização institucional,
retenção e privacidade de `future/EDUCATION.md` continuam necessários antes de
operar com alunos reais.

## Validação local

- `pnpm --filter @devleague/contracts build`: aprovado.
- `pnpm --filter @devleague/web typecheck`: aprovado.
- `pnpm --filter @devleague/web build`: aprovado, incluindo `/schools` estática.
- `pnpm --filter @devleague/web test`: 11 testes existentes aprovados.
- `pnpm exec eslint apps/web --max-warnings=0` e `git diff --check`: aprovados.

A instalação local resolveu Next.js 16.5.0 dentro da faixa upstream `^16.3.0`;
este incremento mantém os manifestos e o lockfile existentes da base do PR.

Browser Use/Chromium local: criar turma vazia e rascunho, recusar nome duplicado,
busca sem resultado, limpar busca, trocar turma, Escape com retorno de foco e
primeiro Tab no link de pular conteúdo. Larguras 320/390/768/1024/1440 px sem
overflow horizontal. Reduced motion: transições 0s e scroll auto. Formulário
local abriu offline após o carregamento; reload offline não foi validado.
Não foram validados banco, login institucional ou judge.

O gate Taste retornou `GATE: FAIL 24 (round 1 of 3)`: suas regras de landing
(hero em tela cheia, efeitos, composição por tela, container sem sidebar e
escala única de títulos) divergem do painel e da identidade existente. Também
reportou contraste no separador do breadcrumb, corrigido, e foco no portal
Dev Tools do Next, ausente no build de produção. O gate não foi aprovado nem
reexecutado após a correção; a revisão funcional e responsiva é independente.
