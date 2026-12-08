import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDraftSession } from './practice-session.js';
import { createPracticeApi } from './practice-api.js';
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((a, b) => {
    resolve = a;
    reject = b;
  });
  return { promise, resolve, reject };
};
const saved = (source, revision = 1) => ({
  draft: { source, revision, updatedAt: '2026-12-08T12:00:00Z' }
});
const scope = {
  version: '20000000-0000-4000-8000-000000000001',
  language: 'javascript',
  starter: 'starter'
};
test('connected draft restores an intentional empty string, without substituting starter', async () => {
  const session = createDraftSession({
    ...scope,
    api: { draft: async () => saved('') }
  });
  await session.load();
  assert.equal(session.getSnapshot().code, '');
  assert.equal(session.getSnapshot().dirty, false);
});
test('editing while save is in flight preserves newer text and updates the acknowledged revision only', async () => {
  const pending = deferred();
  let calls = 0;
  const session = createDraftSession({
    ...scope,
    api: {
      draft: async () => ({ draft: null }),
      save: async () => {
        calls++;
        return pending.promise;
      }
    }
  });
  await session.load();
  session.edit('sent');
  const saving = session.save();
  session.edit('newer');
  await session.save();
  assert.equal(calls, 1);
  pending.resolve(saved('sent'));
  await saving;
  assert.equal(session.getSnapshot().code, 'newer');
  assert.equal(session.getSnapshot().dirty, true);
  assert.equal(session.getSnapshot().revision, 1);
});
test('failed save and 409 preserve text, offer explicit retry and do not advance revision', async () => {
  let fail = true;
  const session = createDraftSession({
    ...scope,
    api: {
      draft: async () => ({ draft: null }),
      save: async () => {
        if (fail) throw { status: 409 };
        return saved('mine');
      }
    }
  });
  await session.load();
  session.edit('mine');
  await session.save();
  assert.equal(session.getSnapshot().code, 'mine');
  assert.match(session.getSnapshot().error, /outra sessão/);
  assert.equal(session.getSnapshot().revision, 0);
  fail = false;
  await session.save();
  assert.equal(session.getSnapshot().dirty, false);
});
test('old loads and disposed account sessions cannot write late source into current state', async () => {
  const first = deferred(),
    second = deferred();
  let call = 0;
  const session = createDraftSession({
    ...scope,
    api: { draft: () => (++call === 1 ? first.promise : second.promise) }
  });
  const a = session.load(),
    b = session.load();
  second.resolve(saved('new'));
  await b;
  first.resolve(saved('old'));
  await a;
  assert.equal(session.getSnapshot().code, 'new');
  const oldAccount = deferred();
  const old = createDraftSession({
    ...scope,
    api: { draft: () => oldAccount.promise }
  });
  const loading = old.load();
  old.dispose();
  oldAccount.resolve(saved('private A'));
  await loading;
  assert.equal(old.getSnapshot().code, '');
});
test('a delayed reload never replaces text edited after the request started', async () => {
  const response = deferred();
  const session = createDraftSession({
    ...scope,
    api: { draft: () => response.promise }
  });
  const loading = session.load();
  session.edit('typed');
  response.resolve(saved('remote'));
  await loading;
  assert.equal(session.getSnapshot().code, 'typed');
  assert.equal(session.getSnapshot().dirty, true);
});
test('connected HTTP uses session bearer, sends only source/revision and never falls back to demonstration', async () => {
  const requests = [];
  const api = createPracticeApi({
    getToken: async () => 'synthetic-token',
    fetcher: async (url, init) => {
      requests.push({ url, init });
      return new Response(JSON.stringify(saved('')), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      });
    }
  });
  await api.save(scope.version, scope.language, '', 0);
  assert.deepEqual(JSON.parse(requests[0].init.body), {
    source: '',
    revision: 0
  });
  assert.equal(
    requests[0].init.headers.Authorization,
    'Bearer synthetic-token'
  );
  const noSession = createPracticeApi({
    getToken: async () => null,
    fetcher: () => {
      throw new Error('must not request');
    }
  });
  await assert.rejects(noSession.draft(scope.version, 'javascript'), {
    status: 401
  });
});
