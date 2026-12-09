import { apiId, createEducationApi } from './education-api.js';
export function createPracticeApi(options) {
  const fetcher = options.fetcher ?? fetch;
  const { request } = createEducationApi({
    ...options,
    fetcher: (url, init) =>
      fetcher(url, { ...init, signal: AbortSignal.timeout(15000) })
  });
  const resource = (version, language) =>
    `/me/practice/drafts/${apiId(version)}/${encodeURIComponent(language)}`;
  async function pages(path) {
    const items = [];
    let cursor = null;
    do {
      const result = await request(
        `${path}?limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`
      );
      items.push(...result.items);
      if (result.nextCursor && result.nextCursor === cursor)
        throw new Error('Paginação inválida. Tente recarregar.');
      cursor = result.nextCursor;
    } while (cursor);
    return items;
  }
  return {
    catalog: () => pages('/problems'),
    problem: (id) => request(`/problems/${apiId(id)}`),
    drafts: () => pages('/me/practice/drafts'),
    draft: (version, language) => request(resource(version, language)),
    save: (version, language, source, revision) =>
      request(resource(version, language), 'PUT', { source, revision })
  };
}
export function practiceError(error) {
  if (error.status === 401)
    return 'Sessão inválida ou expirada. Seu texto permanece nesta tela. Entre novamente para recuperar os rascunhos da conta.';
  if (error.status === 409)
    return 'Este rascunho foi alterado em outra sessão. Seu texto permanece aqui. Copie-o antes de recarregar a versão da conta; nenhuma alteração foi sobrescrita.';
  if (error.status === 404)
    return 'Desafio, versão ou linguagem indisponível. Seu texto permanece nesta tela.';
  if (error.status === 400)
    return 'Confira a linguagem e o limite de 64 KiB em UTF-8. Seu texto permanece nesta tela.';
  if (error.status === 403)
    return 'Conclua os aceites da sua conta para acessar a prática.';
  return 'Não foi possível conectar ao serviço. Seu texto permanece nesta tela. Confira a conexão e tente novamente.';
}
const topicLabels = {
  fundamentals: 'Fundamentos',
  math: 'Matemática',
  strings: 'Strings',
  arrays: 'Arrays',
  loops: 'Laços',
  conditionals: 'Condicionais'
};
export function practiceProblem(problem) {
  return {
    ...problem,
    difficulty: { EASY: 'Fácil', MEDIUM: 'Médio', HARD: 'Difícil' }[
      problem.difficulty
    ],
    topics: problem.categories.map((key) => topicLabels[key] || key),
    summary: `Pratique ${problem.categories.map((key) => topicLabels[key] || key).join(', ') || 'programação'}.`,
    statement: problem.statementMarkdown,
    constraints: problem.constraintsMarkdown,
    examples:
      problem.examples?.map((example) => [
        example.stdin,
        example.expectedOutput
      ]) ?? []
  };
}
