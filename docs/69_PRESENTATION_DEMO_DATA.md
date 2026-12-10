# 69 — Ensaio e exemplos sintéticos da apresentação

Primeira apresentação: **11/12/2026**. Entrega final: **18/12/2026**.
Estado e evidências atuais: [checkpoint 68](68_PRESENTATION_CHECKPOINT_CLOUD_HANDOFF.md).

## Preparar sem tocar em contas reais

Use um perfil temporário de Chrome, sem login DevLeague, e abra
`http://127.0.0.1:5173/home?mode=preview`. Mantenha **Demonstração** visível.
Na Vercel, a proteção do deployment é uma barreira adicional: entre com acesso
Vercel autorizado antes de iniciar o ensaio. Nunca projete links com credenciais.

O catálogo demo e os rascunhos são locais. Arena é uma simulação sem partida online,
judge, rating, vencedor ou execução. Comunidade usa duas identidades fictícias do
navegador; não são usuários autenticados. Education demo mantém seus dados em memória
e reinicia ao recarregar. Não confundir esses domínios nem apresentar demo como
validação de persistência no servidor.

## Discussão preparada, sem conteúdo de alunos

Não há posts pré-carregados nem alteração do vazio aprovado. Crie pela interface:

| Campo | Exemplo original e sintético |
| --- | --- |
| Identidade autora | `ana_demo` |
| Título | Como percorrer um array de trás para frente? |
| Contexto | Exemplo sintético: quero visitar os índices sem alterar o array original. |
| Código opcional | `const valores = [1, 2, 3];` |
| Identidade da resposta, em outra aba | `bruno_demo` |
| Resposta | Comece em valores.length - 1 e diminua o índice até zero. Assim o array original permanece intacto. |

1. Em Comunidade, clique **Nova pergunta**, preencha e **Publicar na demonstração**.
2. Abra outra aba da mesma origem em `/community?mode=preview`, escolha a segunda
   identidade, abra a pergunta e use **Responder na demonstração**.
3. Na aba da autora, use **Marcar como útil**. Mostre que a ação é da autora.
4. Volte à lista, filtre por resposta útil e pesquise `array`.

Esses textos podem permanecer no perfil temporário para a apresentação. Para
recomeçar, feche o perfil temporário; não limpe o armazenamento de contas reais.
`scripts/presentation-demo-smoke.mjs` repete esse ensaio em contexto descartável,
verifica zero chamadas `/api/**` e gera capturas, sem deixar dados no seu Chrome.

## Roteiro falado — aproximadamente cinco minutos

| Tempo | Ação e explicação |
| --- | --- |
| 0:00–0:35 | Abra a Central de atividades. “DevLeague tem prática individual e ensino institucional, com a mesma identidade e conta.” Mostre o indicador do ambiente. |
| 0:35–1:35 | Praticar → Biblioteca → busca/filtro → desafio. Edite no Monaco, salve, volte e retome. “Salvamos o texto; este MVP não executa nem aprova o código.” |
| 1:35–2:05 | Arena demo: confirmação → editor → encerrar. “O formato é demonstrativo e o oponente é simulado; não existe partida online.” |
| 2:05–2:40 | Comunidade: pergunta preparada, resposta de outra identidade e marcação útil. “Discussões desta demonstração ficam neste navegador, separadas das contas reais.” |
| 2:40–3:30 | Education professor: turma, alunos, Criar atividade e etapas Atividade/Conteúdo/Avaliação. Mostre rubrica/publicação ou uma atividade já preparada. |
| 3:30–4:20 | Education aluno em outro perfil conectado autorizado: requisitos, prazo, texto e envio. No fallback, alterne o papel fictício sem recarregar a demo. |
| 4:20–5:00 | Professor: entrega, avaliação humana e publicação explícita. Aluno: feedback. “Permissões e entregas são institucionais; rascunhos pessoais permanecem separados.” |

O checkpoint atual verificou leitura real de atividades, entrega e feedback já
publicados; não criou nem publicou nova atividade/avaliação Education hospedada.
Se optar por fazê-lo ao vivo, use somente a turma sintética autorizada. Não alegue
que o ensaio demonstrativo validou essas escritas remotas.

## Fallback previsível

Deixe Vite iniciado e duas abas prontas: Standard demo e Education demo. Não
dependa do Render Free acordar durante a fala. Não recarregue Education entre
envio e revisão no fallback, pois o estado é em memória. Rascunhos Standard e
discussões demo usam armazenamento local, separado do Education e de Auth.
Monaco, fontes e SVGs são locais; preserve também o editor de texto acessível.

```powershell
node scripts/presentation-demo-smoke.mjs
```

Capturas e resultados do ensaio: [evidências 68](assets/cloud-checkpoint/).
