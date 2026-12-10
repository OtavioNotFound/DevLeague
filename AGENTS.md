# Instruções para agentes do DevLeague

## Memória do projeto

- Leia primeiro [knowledge/Home.md](knowledge/Home.md) e carregue somente as notas relevantes antes das fontes técnicas abaixo.
- Atualize a memória após mudanças significativas e no handoff, vinculando evidências e documentos autoritativos em vez de duplicá-los.
- Separe fatos verificados, limitações, hipóteses e propostas. Nunca registre credenciais, tokens, sessões ou informações sensíveis.

- Comece pelo [README](README.md) e pelas [instruções de implementação](docs/17_CODEX_INSTRUCTIONS.md). Use o [escopo acadêmico do PI](docs/30_PI_MVP_SCOPE.md) e o [ADR-011](docs/16_DECISOES_ARQUITETURAIS.md#adr-011--escopo-acadêmico-do-pi-e-frontend-paralelo) para o recorte aprovado de 18/12/2026.
- O operador local autoriza React e a migração incremental do frontend para JavaScript ES modules, React e Vite em `apps/web-vite`. Preserve `apps/web` (Next.js) como fallback e observe suas [instruções locais](apps/web/AGENTS.md) ao trabalhar nele.
- Preserve o backend NestJS/TypeScript, o monólito modular, as regras de negócio, os contratos, os dados e os gates de segurança. Limite cada mudança ao incremento solicitado. Autorização de frontend não autoriza reescrita de backend ou cutover.
- Priorize Education, Talent e Platform API no piloto local com perfis adultos e dados sintéticos. Mantenha a Arena como área secundária com seus gates. Menores, produção, contratação automatizada, execução arbitrária e serviços pagos permanecem bloqueados.

## Como implementar

- Direção vigente de Standard: [documento 64](docs/64_STANDARD_PILLARS.md), entrada compacta com Praticar/Arena/Comunidade; [documento 63](docs/63_STANDARD_LIBRARY_COLLECTIONS.md) continua como base aprovada da Biblioteca/Coleções. Arena e Comunidade nesta rodada são demonstrações explícitas separadas; não ligar gates nem tratar storage local como backend social. Compartilhe marca, conta e sessão com Education, mantendo workspaces próprios. Não restaurar dashboard misto ou banner de exercício.

- Siga o [design system](docs/12_DESIGN_SYSTEM.md) para identidade, estados, responsividade e acessibilidade. Consulte as skills instaladas que forem pertinentes ao incremento e aplique suas orientações no contexto do produto.
- Confira o estado do worktree antes de editar. Preserve alterações existentes do usuário e de outras tarefas e mantenha o diff restrito ao escopo autorizado.
- Construa interfaces com hierarquia e composição próprias do fluxo. Evite grades genéricas, métricas inventadas e ornamentação que prejudique a leitura ou as ações.
- Identifique demonstrações, fixtures e simulações na interface e na documentação. Nunca apresente chamadas REST, autenticação, permissões, persistência ou resultados simulados como funcionalidades de backend.
- Teste as jornadas pelas entradas reais e verifique interações com teclado, foco, navegação, tamanhos de tela e estados de erro quando aplicável. Registre os comandos, os resultados observados e as verificações pendentes conforme o [documento 17](docs/17_CODEX_INSTRUCTIONS.md) antes de declarar o incremento concluído.
