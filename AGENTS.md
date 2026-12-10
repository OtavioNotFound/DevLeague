# Instruções para agentes do DevLeague

> Continuidade vigente: [70 — encerramento e Linux](docs/70_END_OF_DAY_LINUX_HANDOFF.md), [47 — recuperação segura](docs/47_CROSS_DEVICE_SETUP.md). Visual aprovado; não redesenhar nem implementar features antes da apresentação.

## Memória do projeto

- Leia primeiro [knowledge/Home.md](knowledge/Home.md) e carregue somente as notas relevantes antes das fontes técnicas abaixo.
- Atualize a memória após mudanças significativas e no handoff, vinculando evidências e documentos autoritativos em vez de duplicá-los.
- Separe fatos verificados, limitações, hipóteses e propostas. Nunca registre credenciais, tokens, sessões ou informações sensíveis.

- Comece pelo [README](README.md) e pelas [instruções de implementação](docs/17_CODEX_INSTRUCTIONS.md). Use o [escopo acadêmico do PI](docs/30_PI_MVP_SCOPE.md) e o [ADR-011](docs/16_DECISOES_ARQUITETURAIS.md#adr-011--escopo-acadêmico-do-pi-e-frontend-paralelo) para o recorte aprovado de 18/12/2026.
- O operador local autoriza React e a migração incremental do frontend para JavaScript ES modules, React e Vite em `apps/web-vite`. Preserve `apps/web` (Next.js) como fallback e observe suas [instruções locais](apps/web/AGENTS.md) ao trabalhar nele.
- Preserve o backend NestJS/TypeScript, o monólito modular, as regras de negócio, os contratos, os dados e os gates de segurança. Limite cada mudança ao incremento solicitado. Autorização de frontend não autoriza reescrita de backend ou cutover.
- Priorize Education, Talent e Platform API no piloto local com perfis adultos e dados sintéticos. Mantenha a Arena como área secundária com seus gates. Menores, produção, contratação automatizada, execução arbitrária e serviços pagos permanecem bloqueados.

## Checkpoint vigente

- Visual Standard 66/67 aprovado; entrega e handoff em [68](docs/68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md), roteiro e dados sintéticos em [69](docs/69_PRESENTATION_DEMO_DATA.md). Pedidos históricos de aguardar inspeção foram substituídos pela autorização explícita atual. Não redesenhar.

## Como implementar

- Direção vigente: Home [66](docs/66_STANDARD_ACTIVITY_CENTER.md) visualmente aprovada e preservada; [67](docs/67_STANDARD_PRESENTATION_POLISH.md) estende seu shell a todo Standard e harmoniza as demos Arena/Comunidade. Resultado aprovado e publicado; ver checkpoint 70 e preservar o visual. [63](docs/63_STANDARD_LIBRARY_COLLECTIONS.md) mantém composição/funcionalidade de Biblioteca/Coleções; [64](docs/64_STANDARD_PILLARS.md) mantém limites demonstrativos e gates fechados. Education compartilha marca/conta/sessão, preservando seu workspace próprio. Não reiniciar redesign nem ampliar backend.

- Siga o [design system](docs/12_DESIGN_SYSTEM.md) para identidade, estados, responsividade e acessibilidade. Consulte as skills instaladas que forem pertinentes ao incremento e aplique suas orientações no contexto do produto.
- Confira o estado do worktree antes de editar. Preserve alterações existentes do usuário e de outras tarefas e mantenha o diff restrito ao escopo autorizado.
- Construa interfaces com hierarquia e composição próprias do fluxo. Evite grades genéricas, métricas inventadas e ornamentação que prejudique a leitura ou as ações.
- Identifique demonstrações, fixtures e simulações na interface e na documentação. Nunca apresente chamadas REST, autenticação, permissões, persistência ou resultados simulados como funcionalidades de backend.
- Teste as jornadas pelas entradas reais e verifique interações com teclado, foco, navegação, tamanhos de tela e estados de erro quando aplicável. Registre os comandos, os resultados observados e as verificações pendentes conforme o [documento 17](docs/17_CODEX_INSTRUCTIONS.md) antes de declarar o incremento concluído.
