import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPracticeWorkspace } from './practice-workspace.js';
const problem = {
  id: 'problem-a',
  versionId: 'version-a',
  starterCode: { javascript: 'initial', python: 'python starter' }
};
const api = { draft: async () => ({ draft: null }) };
test('RF-EDITOR-001 keeps pending source across navigation and language changes within one account', async () => {
  const account = createPracticeWorkspace(api);
  const javascript = account.open(problem, 'javascript');
  await javascript.load();
  javascript.edit('pending source');
  const python = account.open(problem, 'python');
  await python.load();
  assert.equal(account.open(problem, 'javascript'), javascript);
  assert.equal(javascript.getSnapshot().code, 'pending source');
  assert.equal(python.getSnapshot().code, 'python starter');
  assert.equal(account.hasPending(), true);
  assert.equal(
    account.entries().find((d) => d.language === 'javascript').dirty,
    true
  );
  account.dispose();
});
test('RF-EDITOR-001 account disposal and version separation prevent source from crossing scopes', async () => {
  const a = createPracticeWorkspace(api),
    b = createPracticeWorkspace(api);
  const old = a.open(problem, 'javascript');
  await old.load();
  old.edit('private A');
  const other = b.open(problem, 'javascript');
  await other.load();
  const next = a.open({ ...problem, versionId: 'version-b' }, 'javascript');
  await next.load();
  assert.equal(other.getSnapshot().code, 'initial');
  assert.equal(next.getSnapshot().code, 'initial');
  a.dispose();
  assert.deepEqual(a.entries(), []);
  assert.equal(a.hasPending(), false);
  assert.throws(() => a.open(problem, 'javascript'));
  b.dispose();
});
test('RF-EDITOR-001 navigation during a save retains newer source and pending state', async () => {
  let resolve;
  const pending = new Promise((r) => {
    resolve = r;
  });
  const a = createPracticeWorkspace({ ...api, save: () => pending });
  const session = a.open(problem, 'javascript');
  await session.load();
  session.edit('sent');
  const saving = session.save();
  session.edit('newer');
  assert.equal(a.open(problem, 'javascript').getSnapshot().code, 'newer');
  resolve({
    draft: { source: 'sent', revision: 1, updatedAt: '2026-12-09T16:00:00Z' }
  });
  await saving;
  assert.equal(session.getSnapshot().code, 'newer');
  assert.equal(a.hasPending(), true);
  a.dispose();
});
