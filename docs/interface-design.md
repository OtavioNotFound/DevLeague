# Interface DevLeague

Redesign do frontend existente, com Next.js, React, CSS e Lucide. Mantém os serviços, a autenticação, as rotas e a execução de código já presentes no repositório.

## Direção

Taste Skill (`Leonxlnx/taste-skill`, `design-taste-frontend`), instalada no ambiente Codex em 20/10/2026.

- Página pública: **The product performs**, seed `1480103542`. A ideia é transformar o próprio problema Eco do Array em um exemplo que o visitante pode experimentar antes do cadastro.
- Aplicação: **True-black flat**, seed `356415774`. Superfícies neutras e controles claros; cores reservadas a resultados, dificuldade e erros.
- Tipografia: Switzer 400, 500 e 600, servida localmente em `apps/web/public/fonts`. Origem: [Fontshare](https://www.fontshare.com/fonts/switzer). Código continua em fonte monoespaçada do sistema.
- Sem fotos de banco: a interface de um produto de programação é o material visual. Os problemas exibidos na página pública são os exemplos já presentes em `lib/demo-data.ts`; os números das contas continuam vindo da API ou do modo demo existente.
- A navegação desktop usa barra lateral de 210 px. Em celular vira uma barra inferior. O editor passa de duas colunas a uma coluna em telas menores.

## Conteúdo e comportamento

- Página pública com apresentação, exemplo interativo, explicação da prática e do X1, seleção de desafios, perguntas frequentes e acesso ao treino.
- O exemplo inicial inverte uma sequência de inteiros no próprio navegador. Ele demonstra a saída; não executa Python e não apresenta resultado de juiz ou rating.
- Login, cadastro e recuperação de senha mantêm seus formulários e validações.
- Início, catálogo, prática, fila, partida, resultado, perfil, configurações e páginas legais compartilham a nova tipografia e paleta.
- Não foram adicionadas bibliotecas de interface, animação ou execução.
- Animações pequenas de entrada usam Web Animations e IntersectionObserver; o conteúdo continua disponível sem JavaScript, com movimento reduzido ou em navegador sem suporte.

## Validação local

Relatórios e capturas da Taste Skill ficam em `.taste-skill/`, ignorada pelo Git. A prévia local usa `NEXT_PUBLIC_DEMO_MODE=true` somente no processo de build/execução para permitir revisar as telas internas sem credenciais. O código não habilita esse modo por padrão. Autenticação e partidas reais dependem da infraestrutura descrita no README.

O verificador de margens da skill mede caixas de texto e controles em vez dos contêineres de superfície. A exceção `off-centre`, quando usada, é respaldada pela inspeção dos contêineres e das capturas: as telas usam margens iguais nas duas bordas.

A exceção `still-page` mantém o pedido de uma interface simples para quem está aprendendo: há feedback nos controles e entradas discretas, sem adicionar movimentos só para atingir a contagem mínima de animações da skill. O aviso de fotografia/vídeo é intencional: a demonstração do software substitui imagens decorativas. O aviso de cartões desalinhados no início decorre do estado vazio de atividade, que mantém a altura do próprio conteúdo em vez de criar uma área vazia para igualar as duas listas.

Enquanto o Monaco é carregado, um campo de código editável permite escrever, executar e salvar a solução. O realce de sintaxe assume a mesma solução quando o editor completo estiver pronto. A integração com os avaliadores existentes permanece igual.

### Resultado da revisão

- Compilação de produção e checagem de TypeScript concluídas.
- ESLint dos componentes alterados sem avisos; 11 testes existentes passaram.
- 15 rotas conferidas em 1440 e 390 px, totalizando 30 combinações, sem transbordamento horizontal.
- Exemplo interativo: sequência padrão, inteiros negativos, reinício e entrada inválida conferidos. Abertura das perguntas, visibilidade de senha e filtro de dificuldade conferidos.
- Com requisições externas bloqueadas, o editor alternativo editou e validou JavaScript contra os dois exemplos públicos.
- Revisão visual própria: hierarquia 8/10, legibilidade 8/10, identidade 7/10, adaptação móvel 8/10. Limites: o início de uma conta nova tem bastante espaço livre por não inventar atividade; textos técnicos e estados de infraestrutura vêm da base e podem ser simplificados em uma rodada de conteúdo.

Não há clipes decorativos: o exemplo interativo é a demonstração do produto. O desenho continua simples e legível, sem cenas que prendam a rolagem.
