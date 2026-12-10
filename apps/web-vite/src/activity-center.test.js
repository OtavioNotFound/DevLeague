import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activityCatalog, activityProblemHref, mostRecentSavedDraft, activityRecentDraft, activityDemoHref } from './activity-center.js';
import { safeDestination } from './routes.js';

const collection = [
  { id: 'published-one', versionId: 'v1', topics: ['Strings', 'Arrays'], title: 'Publicado um' },
  { id: 'published-two', versionId: 'v2', topics: ['Arrays', 'Matemática'], title: 'Publicado dois' },
  { id: 'published-three', topics: ['Laços'], title: 'Publicado três' },
  { id: 'published-four', topics: ['Fundamentos'], title: 'Publicado quatro' }
];

test('RF-PRACTICE-003 Home uses only supplied published catalog, at most three entries and four actual themes', () => {
  const result = activityCatalog({ collection: [...collection, collection[0]] });
  assert.equal(result.status, 'ready');
  assert.deepEqual(result.challenges.map(item => item.id), ['published-one', 'published-two', 'published-three']);
  assert.deepEqual(result.themes.map(item => item.topic), ['Strings', 'Arrays', 'Matemática', 'Laços']);
  assert.equal(new URL(result.themes[2].href, 'https://devleague.invalid').searchParams.get('topic'), 'Matemática');
});

test('PI-SEC-001 Home has no fixture fallback with missing, empty, loading or failed connected catalog', () => {
  for (const input of [undefined, { collection: [] }, { collection, loading: true }, { collection, error: 'Catalog unavailable' }]) {
    const result = activityCatalog(input);
    assert.deepEqual(result.challenges, []);
    assert.deepEqual(result.themes, []);
  }
  assert.equal(activityCatalog({ collection: [] }).status, 'empty');
  assert.equal(activityCatalog({ loading: true }).status, 'loading');
  assert.equal(activityCatalog({ error: 'offline' }).status, 'error');
});

test('RF-EDITOR-001 Home resumes the most recently saved current-version draft rather than a newer unsaved edit', () => {
  const older = { challenge: collection[0], language: 'javascript', savedAt: '2026-12-10T10:00:00Z' };
  const latest = { challenge: collection[1], language: 'python', savedAt: '2026-12-10T11:00:00Z', dirty: true };
  const repository = { list: () => [
    { challenge: collection[2], touchedAt: '2026-12-10T12:00:00Z', dirty: true }, older, latest,
    { challenge: { ...collection[0], versionId: 'old' }, savedAt: '2026-12-10T14:00:00Z' }
  ] };
  assert.equal(mostRecentSavedDraft(repository, collection), latest);
  assert.equal(activityProblemHref(latest.challenge, latest.language), '/practice/published-two?language=python');
});

test('PI-SEC-001 Home never shows account drafts when storage is unavailable, invalid or catalog is absent', () => {
  assert.equal(mostRecentSavedDraft(undefined, collection), null);
  assert.equal(mostRecentSavedDraft({ available: false, list: () => { throw Error('must not read unavailable storage'); } }, collection), null);
  assert.equal(mostRecentSavedDraft({ list: () => [{ challenge: collection[0], savedAt: 'invalid' }] }, collection), null);
  assert.equal(mostRecentSavedDraft({ list: () => [{ challenge: collection[0], savedAt: '2026-12-10T10:00:00Z' }] }), null);
});

test('RF-EDITOR-001 Home challenge and resume destinations retain actual IDs and selected language through sign-in', () => {
  const destination = activityProblemHref({ id: 'actual-id', resumeLanguage: 'cpp' });
  assert.equal(destination, '/practice/actual-id?language=cpp');
  assert.equal(safeDestination(destination), destination);
  assert.equal(activityProblemHref({ id: 'actual-id' }), '/practice/actual-id');
});

test('PI-ARENA-001 Home Arena and Community actions enter existing explicit demos without inventing connected routes', () => {
  assert.equal(activityDemoHref('arena'), '/arena?mode=preview');
  assert.equal(activityDemoHref('community'), '/community?mode=preview');
  assert.equal(safeDestination(activityDemoHref('arena')), '/home');
  assert.equal(activityDemoHref('unavailable'), undefined);
});

test('RF-EDITOR-001 Home preserves unsaved navigation without inventing a saved timestamp or completion', () => {
  const pending = { challenge: collection[0], language: 'cpp', dirty: true, touchedAt: '2026-12-10T12:00:00Z' };
  const saved = { challenge: collection[1], language: 'python', savedAt: '2026-12-10T11:00:00Z' };
  const repository = { list: () => [saved, pending] };
  assert.equal(activityRecentDraft(repository, collection), pending);
  assert.equal(activityRecentDraft(repository, collection).savedAt, undefined);
  assert.equal(activityProblemHref(pending.challenge, pending.language), '/practice/published-one?language=cpp');
  assert.equal(activityRecentDraft({ list: () => [saved] }, collection), saved);
  assert.equal(activityRecentDraft({ available: false, list: () => [pending] }, collection), null);
});
