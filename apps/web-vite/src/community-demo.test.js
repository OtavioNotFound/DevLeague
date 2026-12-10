import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCommunityDemoStore, communityDemoKey } from './community-demo.js';
import { nextArenaPhase } from './arena-demo.js';
function fixture() { const entries = new Map(); return { getItem: k => entries.get(k) || null, setItem: (k,v) => entries.set(k,v), removeItem: k => entries.delete(k) }; }
function store(storage) { let id = 0; return createCommunityDemoStore(storage, { now: () => '2026-12-10T12:00:00Z', id: () => 'demo-' + id++ }); }
test('community demonstration: distinct author/replier, local reload and helpful response ownership', () => {
  const storage = fixture(), author = store(storage);
  const id = author.ask('demo-ana', 'Como inverter?', 'Quero entender a ordem.', 'const a = [1, 2];');
  const respondent = store(storage);
  // Use the same id source as the first repository to keep fixture identities unique.
  author.reply('demo-bruno', id, 'Percorra do fim ao início.');
  const response = respondent.load().questions[0].replies[0];
  assert.throws(() => respondent.helpful('demo-bruno', id, response.id), /Somente/);
  author.helpful('demo-ana', id, response.id);
  assert.equal(respondent.load().questions[0].helpfulId, response.id);
  author.helpful('demo-ana', id, response.id);
  assert.equal(respondent.load().questions[0].helpfulId, null);
  author.reply('demo-ana', id, 'Complemento da autora.');
  assert.throws(() => author.helpful('demo-ana', id, author.load().questions[0].replies[1].id), /outra pessoa/);
});
test('community demonstration never imports account work and retains text/code as inert strings', () => {
  const storage = fixture(); storage.setItem('education:private', 'private');
  const repo = store(storage), text = '<img src=x onerror=alert(1)><script>bad()</script>';
  repo.ask('demo-ana', text, text, text);
  assert.equal(repo.load().questions[0].code, text);
  assert.equal(repo.load().questions[0].body, text);
  repo.clear(); assert.deepEqual(repo.load().questions, []);
  assert.equal(storage.getItem('education:private'), 'private');
});
test('community demonstration rejects missing content, unknown identities, corrupt data and oversized posts', () => {
  const storage = fixture(), repo = store(storage);
  assert.throws(() => repo.ask('account-id', 'A', 'B'), /identidade/);
  assert.throws(() => repo.ask('demo-ana', '', 'B'), /texto/);
  assert.throws(() => repo.ask('demo-ana', 'T', 'x'.repeat(4001)), /limite/);
  assert.throws(() => repo.reply('demo-bruno', 'missing', 'reply'), /disponível/);
  storage.setItem(communityDemoKey, '{broken'); assert.throws(() => repo.load(), /dados locais/);
  repo.clear(); assert.equal(repo.load().questions.length, 0);
});
test('community demonstration storage failure never claims to publish successfully', () => {
  const repo = store({ ...fixture(), setItem: () => { throw new Error('storage blocked'); } });
  assert.throws(() => repo.ask('demo-ana', 'T', 'B'), /storage blocked/);
});
test('Arena demonstration advances only by explicit actions and does not create a competitive result', () => {
  let phase = 'lobby'; for (const action of ['ready','enter','finish']) phase = nextArenaPhase(phase, action);
  assert.equal(phase, 'finished');
  assert.throws(() => nextArenaPhase('lobby', 'finish'));
  assert.throws(() => nextArenaPhase('arena', 'submit'));
});
