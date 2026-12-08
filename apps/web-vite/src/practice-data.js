// Coleção original e sintética. IDs independentes do catálogo autenticado da API.
export const challenges = [
  {
    id: 'conta-da-expedicao',
    title: 'A conta da expedição',
    difficulty: 'Fácil',
    topics: ['Fundamentos'],
    summary: 'Transforme quantidade e preço no custo de uma viagem.',
    statement:
      'Implemente custoTotal(quantidade, preco). Retorne o produto dos dois números, sem formatar como moeda. Quantidade é um inteiro de 0 a 1000 e preço é um número de 0 a 1000 com até duas casas decimais. Não arredonde o resultado.',
    starter:
      'function custoTotal(quantidade, preco) {\n  // Retorne o custo total.\n}\n',
    examples: [
      ['custoTotal(3, 12)', '36'],
      ['custoTotal(0, 9.5)', '0']
    ]
  },
  {
    id: 'bagagem-a-bordo',
    title: 'Bagagem a bordo',
    difficulty: 'Fácil',
    topics: ['Condicionais'],
    summary: 'Decida se uma mochila está dentro do limite.',
    statement:
      'Implemente podeEmbarcar(peso). Retorne true quando o peso for menor ou igual a 10 e false quando ultrapassar 10. Peso é um número entre 0 e 100, em quilogramas. O limite de 10 está incluído.',
    starter:
      'function podeEmbarcar(peso) {\n  // Verifique o limite de peso.\n}\n',
    examples: [
      ['podeEmbarcar(10)', 'true'],
      ['podeEmbarcar(10.1)', 'false']
    ]
  },
  {
    id: 'passos-da-trilha',
    title: 'Passos da trilha',
    difficulty: 'Fácil',
    topics: ['Laços', 'Fundamentos'],
    summary: 'Some as distâncias de cada etapa do percurso.',
    statement:
      'Implemente distanciaTotal(etapas). Receba um array de 0 a 100 inteiros não negativos, cada um até 1000, e retorne a soma. Um array vazio deve retornar 0. Não altere o array recebido.',
    starter: 'function distanciaTotal(etapas) {\n  // Some as distâncias.\n}\n',
    examples: [
      ['distanciaTotal([4, 7, 3])', '14'],
      ['distanciaTotal([])', '0']
    ]
  },
  {
    id: 'etiqueta-de-destino',
    title: 'Etiqueta de destino',
    difficulty: 'Fácil',
    topics: ['Strings'],
    summary: 'Prepare o nome de um destino para uma etiqueta.',
    statement:
      'Implemente etiqueta(nome). Remova espaços em branco somente do início e do fim e converta o texto para letras minúsculas. Preserve espaços internos e acentos. A entrada é uma string com até 100 caracteres; uma entrada só de espaços retorna uma string vazia.',
    starter:
      'function etiqueta(nome) {\n  // Normalize o nome do destino.\n}\n',
    examples: [
      ['etiqueta("  RECIFE  ")', '"recife"'],
      ['etiqueta("  São Paulo ")', '"são paulo"']
    ]
  },
  {
    id: 'suprimentos-em-falta',
    title: 'Suprimentos em falta',
    difficulty: 'Médio',
    topics: ['Arrays', 'Condicionais'],
    summary: 'Encontre os itens que precisam de reposição.',
    statement:
      'Implemente itensEmFalta(estoque). Receba até 100 objetos com nome (string) e quantidade (inteiro de 0 a 1000). Retorne um array dos nomes cuja quantidade seja 0, na ordem original. Preserve repetições e não modifique os objetos. Sem itens em falta, retorne [].',
    starter:
      'function itensEmFalta(estoque) {\n  // Retorne os nomes dos itens sem estoque.\n}\n',
    examples: [
      [
        'itensEmFalta([{nome: "água", quantidade: 0}, {nome: "mapa", quantidade: 2}])',
        '["água"]'
      ],
      ['itensEmFalta([])', '[]']
    ]
  },
  {
    id: 'diario-de-viagem',
    title: 'Diário de viagem',
    difficulty: 'Médio',
    topics: ['Strings', 'Laços', 'Arrays'],
    summary: 'Reúna destinos distintos, preservando a ordem da viagem.',
    statement:
      'Implemente destinosUnicos(destinos). Receba até 100 nomes de cidades, cada um com até 100 caracteres. Retorne cada nome apenas na primeira ocorrência, preservando a ordem. A comparação é exata: "Recife" e "recife" são diferentes. Não altere a entrada; para [], retorne [].',
    starter:
      'function destinosUnicos(destinos) {\n  // Preserve a primeira ocorrência de cada destino.\n}\n',
    examples: [
      [
        'destinosUnicos(["Recife", "Olinda", "Recife"])',
        '["Recife", "Olinda"]'
      ],
      ['destinosUnicos([])', '[]']
    ]
  }
].map((challenge) => ({ ...challenge, language: 'javascript', version: 1 }));
export const topics = [
  ...new Set(challenges.flatMap((challenge) => challenge.topics))
];
const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
export function filterChallenges(
  { query = '', difficulty = '', topic = '' } = {},
  collection = challenges
) {
  const search = normalize(query);
  return collection.filter(
    (challenge) =>
      (!difficulty || challenge.difficulty === difficulty) &&
      (!topic || challenge.topics.includes(topic)) &&
      (!search ||
        normalize([challenge.title, ...challenge.topics].join(' ')).includes(
          search
        ))
  );
}
