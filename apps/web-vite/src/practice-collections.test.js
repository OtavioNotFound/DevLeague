import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCollections, collectionHref } from './practice-collections.js';
import { filterChallenges } from './practice-data.js';
import { createPracticeApi, practiceProblem } from './practice-api.js';
import { safeDestination, isWorkspace } from './routes.js';

test('RF-PRACTICE-003 collections include only populated topics and count distinct challenges', () => {
  assert.deepEqual(buildCollections([]), []);
  const catalog = [
    { id: 'a', topics: ['Strings', 'Strings', 'Arrays'] },
    { id: 'b', topics: ['Strings'] },
    { id: 'a', topics: ['Strings', 'Arrays'] },
    { id: 'c', topics: [] }
  ];
  const groups = buildCollections(catalog);
  assert.deepEqual(groups.map(({ topic, count }) => [topic, count]), [['Strings', 2], ['Arrays', 1]]);
  assert.ok(groups.every(group => group.symbol && group.description));
});

test('RF-PRACTICE-003 collection URLs use the exact catalog topic and combine with search/difficulty', () => {
  const catalog = [
    { id: 'a', title: 'Cálculo simples', topics: ['Matemática'], difficulty: 'Fácil' },
    { id: 'b', title: 'Cálculo de lista', topics: ['Matemática', 'Arrays'], difficulty: 'Médio' },
    { id: 'c', title: 'Lista simples', topics: ['Arrays'], difficulty: 'Fácil' }
  ];
  for (const group of buildCollections(catalog)) {
    const url = new URL(collectionHref(group.topic), 'https://devleague.invalid');
    const filters = Object.fromEntries(url.searchParams);
    assert.equal(filterChallenges(filters, catalog).length, group.count);
    assert.ok(filterChallenges({ ...filters, query: 'simples', difficulty: 'Fácil' }, catalog).every(item => item.topics.includes(group.topic) && item.difficulty === 'Fácil'));
  }
  const topic = 'Tema / acentos & símbolos';
  assert.equal(new URL(collectionHref(topic), 'https://devleague.invalid').searchParams.get('topic'), topic);
  assert.equal(buildCollections([{ id: 'new', topics: [topic] }])[0].topic, topic);
});

test('RF-PRACTICE-003 collection counts include later authenticated catalog pages', async () => {
  const calls = [];
  const api = createPracticeApi({
    baseUrl: '/api/v1', getToken: async () => 'synthetic-test-token',
    fetcher: async url => {
      calls.push(url);
      const next = url.includes('cursor=');
      return new Response(JSON.stringify({
        items: next ? [
          { id: 'b', categories: ['strings', 'arrays'], difficulty: 'MEDIUM' }
        ] : [{ id: 'a', categories: ['strings'], difficulty: 'EASY' }],
        nextCursor: next ? null : 'page-2'
      }), { status: 200 });
    }
  });
  const catalog = (await api.catalog()).map(practiceProblem);
  assert.equal(calls.length, 2);
  assert.match(calls[1], /cursor=page-2/);
  assert.deepEqual(buildCollections(catalog).map(({ topic, count }) => [topic, count]), [['Strings', 2], ['Arrays', 1]]);
});

test('PI-SEC-001 collection and draft destinations survive authentication without accepting demonstration redirects', () => {
  assert.equal(isWorkspace('/collections'), true);
  assert.equal(safeDestination('/collections'), '/collections');
  assert.equal(safeDestination('/practice?draft=with&topic=Strings'), '/practice?draft=with&topic=Strings');
  assert.equal(safeDestination('/collections?mode=preview'), '/home');
});
