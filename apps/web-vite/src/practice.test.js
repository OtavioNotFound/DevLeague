import { test } from 'node:test';
import assert from 'node:assert/strict';
import { challenges, filterChallenges } from './practice-data.js';
import { createDraftRepository, draftKey } from './practice-drafts.js';
const challenge = challenges[0];
function fixture() {
  const entries = new Map();
  return {
    entries,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key)
  };
}
test('RF-PRACTICE-003: title/topic search combines with both filters and ignores accents', () => {
  assert.deepEqual(
    filterChallenges({
      query: 'LACOS',
      difficulty: 'Médio',
      topic: 'Arrays'
    }).map((item) => item.id),
    ['diario-de-viagem']
  );
  assert.equal(
    filterChallenges({ query: 'bagagem', difficulty: 'Médio' }).length,
    0
  );
  assert.equal(
    filterChallenges({ query: '  EXPEDIÇÃO  ' })[0].id,
    challenge.id
  );
  assert.equal(filterChallenges({}).length, 6);
});
test('stable original fixtures define starter, examples, language and expected behavior', () => {
  assert.equal(new Set(challenges.map((item) => item.id)).size, 6);
  for (const item of challenges) {
    assert.equal(item.language, 'javascript');
    assert.ok(
      item.statement.length > 100 &&
        item.starter.includes('function ') &&
        item.examples.length >= 2 &&
        item.topics.length
    );
  }
});
test('draft saves and restores exactly after a new repository; never creates completion or rating', () => {
  const storage = fixture();
  const repository = createDraftRepository(() => storage);
  const code = 'function custoTotal(a, b) {\n  return a * b;\n}\n';
  repository.edit(challenge, code);
  assert.equal(repository.list()[0].dirty, true);
  assert.equal(repository.save(challenge).dirty, false);
  const restored = createDraftRepository(() => storage).read(challenge);
  assert.equal(restored.code, code);
  const payload = JSON.parse(storage.getItem(draftKey(challenge)));
  assert.deepEqual(Object.keys(payload).sort(), [
    'challengeId',
    'challengeVersion',
    'code',
    'language',
    'savedAt',
    'version'
  ]);
  assert.equal('completed' in restored, false);
  assert.equal('rating' in payload, false);
});
test('drafts are isolated by challenge/language and reset touches only synthetic Standard key', () => {
  const storage = fixture();
  storage.setItem('education:do-not-touch', 'private');
  const repository = createDraftRepository(() => storage);
  repository.edit(challenge, 'first');
  repository.save(challenge);
  repository.edit(challenges[1], 'second');
  repository.save(challenges[1]);
  assert.notEqual(
    draftKey(challenge),
    draftKey({ ...challenge, language: 'python' })
  );
  assert.equal(repository.reset(challenge).code, challenge.starter);
  assert.equal(repository.list().length, 1);
  assert.equal(storage.getItem('education:do-not-touch'), 'private');
  assert.equal(storage.getItem(draftKey(challenge)), null);
});
test('malformed, outdated, mismatched and oversized data recover safely without silently deleting it', () => {
  const valid = {
    version: 1,
    challengeVersion: 1,
    challengeId: challenge.id,
    language: 'javascript',
    code: 'draft',
    savedAt: '2026-12-08T12:00:00Z'
  };
  for (const raw of [
    '{bad',
    'null',
    JSON.stringify({ ...valid, version: 0 }),
    JSON.stringify({ ...valid, challengeVersion: 0 }),
    JSON.stringify({ ...valid, challengeId: 'wrong' }),
    JSON.stringify({ ...valid, code: 'a'.repeat(20001) }),
    JSON.stringify({ ...valid, savedAt: 'bad' })
  ]) {
    const storage = fixture();
    storage.setItem(draftKey(challenge), raw);
    const repository = createDraftRepository(() => storage);
    assert.ok(repository.read(challenge).error);
    assert.equal(repository.read(challenge).code, challenge.starter);
    assert.equal(storage.getItem(draftKey(challenge)), raw);
    assert.equal(repository.reset(challenge).error, '');
  }
});
test('unavailable storage keeps edited text in session, retries successfully when access recovers', () => {
  const storage = fixture();
  let blocked = true;
  const repository = createDraftRepository(() => {
    if (blocked) throw new Error('Denied');
    return storage;
  });
  assert.ok(repository.read(challenge).error);
  repository.edit(challenge, 'keep this');
  assert.ok(repository.save(challenge).error);
  assert.equal(repository.reset(challenge).code, 'keep this');
  assert.equal(repository.list()[0].code, 'keep this');
  blocked = false;
  assert.equal(repository.save(challenge).error, '');
  assert.equal(
    createDraftRepository(() => storage).read(challenge).code,
    'keep this'
  );
});
test('quota failure preserves previous durable draft and current text; failed reset never erases memory', () => {
  const storage = fixture();
  const repository = createDraftRepository(() => storage);
  repository.edit(challenge, 'durable');
  repository.save(challenge);
  storage.setItem = () => {
    throw new Error('QuotaExceededError');
  };
  storage.removeItem = () => {
    throw new Error('Denied');
  };
  repository.edit(challenge, 'new text');
  assert.ok(repository.save(challenge).error);
  assert.equal(repository.reset(challenge).code, 'new text');
  assert.equal(
    createDraftRepository(() => storage).read(challenge).code,
    'durable'
  );
});

test('dashboard continues the most recently edited draft, across unsaved challenges', () => {
  let tick = 0;
  const repository = createDraftRepository(
    () => fixture(),
    () => `2026-12-08T12:00:0${tick++}Z`
  );
  repository.edit(challenges[0], 'older');
  repository.edit(challenges[1], 'newer');
  assert.equal(repository.list()[0].challenge.id, challenges[1].id);
  repository.edit(challenges[0], 'latest');
  assert.equal(repository.list()[0].code, 'latest');
});

test('Monaco text above the persistence limit is kept in memory and never written', () => {
  const storage = fixture();
  const repository = createDraftRepository(() => storage);
  repository.edit(challenge, 'x'.repeat(20001));
  assert.ok(repository.save(challenge).error);
  assert.equal(repository.read(challenge).code.length, 20001);
  assert.equal(storage.getItem(draftKey(challenge)), null);
});
