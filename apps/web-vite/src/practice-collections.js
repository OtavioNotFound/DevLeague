// Collections are topic entry points into the fully paginated catalog, never a curriculum.
const topics = {
  Fundamentos: { description: 'Pratique operações básicas e transforme entradas em resultados.', tone: 'rose', symbol: 'm23 19-12 13 12 13m18-26 12 13-12 13m-6-32-6 38' },
  Strings: { description: 'Manipule textos, compare caracteres e organize palavras.', tone: 'blue', symbol: 'M14 19h16m-8 0v26m-10 0h20m5-15c0-9 15-9 15 0v15m0-9H42c-8 0-8 9 0 9h10' },
  Matemática: { description: 'Explore cálculos e encontre relações entre números.', tone: 'amber', symbol: 'M13 21h16m-8-8v16m17-12h14m-14 8h14M14 42l13 13m0-13L14 55m24-7h14' },
  Arrays: { description: 'Percorra listas, encontre elementos e organize seus dados.', tone: 'teal', symbol: 'M12 16H7v32h5m40-32h5v32h-5M17 24h10v16H17zm20 0h10v16H37z' },
  Laços: { description: 'Repita operações e percorra sequências com controle.', tone: 'teal', symbol: 'M17 22a19 19 0 0 1 32 10m-6-7 6 7 7-7M47 42a19 19 0 0 1-32-10m6 7-6-7-7 7' },
  Condicionais: { description: 'Compare valores e escolha como seu código deve responder.', tone: 'amber', symbol: 'm32 10 14 14-14 14-14-14zM18 24H9v27h13m24-27h9v27H42' }
};
export function collectionHref(topic) {
  return '/practice?' + new URLSearchParams({ topic });
}
export function buildCollections(catalog) {
  const counts = new Map();
  // Identity is a challenge, not a category occurrence or a draft language.
  const seen = new Set();
  for (const challenge of catalog) {
    if (seen.has(challenge.id)) continue;
    seen.add(challenge.id);
    for (const topic of new Set(challenge.topics)) counts.set(topic, (counts.get(topic) || 0) + 1);
  }
  return [...counts].map(([topic, count]) => ({ topic, count, ...(topics[topic] || { description: `Pratique os desafios de ${topic} disponíveis na Biblioteca.`, tone: 'rose', symbol: 'm23 19-12 13 12 13m18-26 12 13-12 13' }) }));
}
