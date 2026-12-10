// Browser-local demonstration only. These identities and checks are not server authorization.
export const demoPeople = [
  { id: 'demo-ana', username: 'ana_demo' },
  { id: 'demo-bruno', username: 'bruno_demo' }
];
export const communityDemoKey = 'devleague:community-demo:v1';
export function filterCommunityQuestions(questions, { query = '', status = '' } = {}) {
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
  const search = normalize(query);
  return questions.filter(question => (!search || normalize(question.title + ' ' + question.body).includes(search)) &&
    (status !== 'unanswered' || question.replies.length === 0) &&
    (status !== 'helpful' || Boolean(question.helpfulId)));
}
const fail = message => { throw new Error(message); };
const person = id => demoPeople.find(p => p.id === id) || fail('Escolha uma identidade da demonstração.');
function content(value, max, required = true) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) fail('Confira o texto e o limite de caracteres.');
  return value.trim();
}
function validate(data) {
  if (data?.version !== 1 || !Array.isArray(data.questions) || data.questions.length > 20) fail('Os dados da demonstração estão inválidos. Reinicie a demonstração para continuar.');
  const ids = new Set();
  const identity = item => {
    if (typeof item.id !== 'string' || !item.id || ids.has(item.id) || !Number.isFinite(Date.parse(item.createdAt))) fail('Os dados da demonstração estão inválidos.');
    ids.add(item.id); person(item.authorId);
  };
  for (const q of data.questions) {
    identity(q); content(q.title, 140); content(q.body, 4000); content(q.code, 6000, false);
    if (!Array.isArray(q.replies) || q.replies.length > 50) fail('Os dados da demonstração estão inválidos.');
    for (const r of q.replies) { identity(r); content(r.body, 4000); content(r.code, 6000, false); }
    if (q.helpfulId && !q.replies.some(r => r.id === q.helpfulId && r.authorId !== q.authorId)) fail('Resposta útil inválida.');
  }
  return data;
}
export function createCommunityDemoStore(storage, { now = () => new Date().toISOString(), id = () => crypto.randomUUID() } = {}) {
  const load = () => {
    const raw = storage.getItem(communityDemoKey);
    if (raw && raw.length > 128000) fail('A demonstração atingiu o limite de armazenamento. Reinicie para continuar.');
    try { return raw ? validate(JSON.parse(raw)) : { version: 1, questions: [] }; }
    catch { return fail('Não foi possível ler os dados locais. Reinicie a demonstração para continuar.'); }
  };
  const save = data => {
    validate(data);
    const raw = JSON.stringify(data);
    if (raw.length > 128000) fail('A demonstração atingiu o limite de armazenamento. Reinicie para continuar.');
    storage.setItem(communityDemoKey, raw); return data;
  };
  const question = (data, qid) => data.questions.find(q => q.id === qid) || fail('Esta pergunta não está mais disponível. Atualize a demonstração.');
  return {
    load,
    ask(actor, title, body, code = '') {
      person(actor); const data = load();
      if (data.questions.length >= 20) fail('Limite de 20 perguntas da demonstração atingido.');
      const q = { id: id(), authorId: actor, title: content(title, 140), body: content(body, 4000), code: content(code, 6000, false), createdAt: now(), replies: [], helpfulId: null };
      data.questions.unshift(q); save(data); return q.id;
    },
    reply(actor, qid, body, code = '') {
      person(actor); const data = load(), q = question(data, qid);
      if (q.replies.length >= 50) fail('Limite de respostas desta demonstração atingido.');
      q.replies.push({ id: id(), authorId: actor, body: content(body, 4000), code: content(code, 6000, false), createdAt: now() });
      save(data);
    },
    helpful(actor, qid, rid) {
      person(actor); const data = load(), q = question(data, qid);
      if (q.authorId !== actor) fail('Somente quem fez a pergunta pode marcar a resposta útil.');
      const reply = q.replies.find(r => r.id === rid);
      if (!reply || reply.authorId === actor) fail('Escolha a resposta de outra pessoa.');
      q.helpfulId = q.helpfulId === rid ? null : rid; save(data);
    },
    clear: () => storage.removeItem(communityDemoKey)
  };
}
