import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arenaPresentation, arenaProblem, nextArenaPhase } from './arena-demo.js';
import { filterCommunityQuestions } from './community-demo.js';

test('PI-ARENA-001 presentation readiness follows only the existing explicit phase, never a verdict or timer', () => {
  let phase = 'lobby';
  assert.deepEqual(arenaPresentation(phase), { stage: 'Preparação', opponentReady: false });
  phase = nextArenaPhase(phase, 'ready');
  assert.deepEqual(arenaPresentation(phase), { stage: 'Preparação', opponentReady: true });
  phase = nextArenaPhase(phase, 'enter');
  assert.equal(arenaPresentation(phase).stage, 'Desafio');
  phase = nextArenaPhase(phase, 'finish');
  assert.equal(arenaPresentation(phase).stage, 'Encerramento');
  assert.throws(() => arenaPresentation('ranked'));
  assert.ok(arenaProblem.example.includes(arenaProblem.input));
  assert.ok(arenaProblem.example.includes(arenaProblem.expectedOutput));
});

const questions = [
  { id: 'a', title: 'Como usar funções?', body: 'Dúvida sobre arrays', replies: [], helpfulId: null },
  { id: 'b', title: 'Laços', body: 'Uma resposta existente', replies: [{ id: 'r' }], helpfulId: 'r' },
  { id: 'c', title: 'Strings', body: 'Comparar textos', replies: [{ id: 's' }], helpfulId: null }
];
test('community list searches actual local titles/context without accents and combines existing unanswered state', () => {
  assert.deepEqual(filterCommunityQuestions(questions, { query: ' FUNCOES ', status: 'unanswered' }).map(q => q.id), ['a']);
  assert.deepEqual(filterCommunityQuestions(questions, { query: 'arrays' }).map(q => q.id), ['a']);
  assert.deepEqual(filterCommunityQuestions(questions, { query: 'strings', status: 'unanswered' }), []);
});
test('community helpful filter derives only stored helpful-answer state and does not mutate or fabricate counts', () => {
  const original = JSON.stringify(questions);
  assert.deepEqual(filterCommunityQuestions(questions, { status: 'helpful' }).map(q => q.id), ['b']);
  assert.equal(filterCommunityQuestions(questions).length, 3);
  assert.deepEqual(filterCommunityQuestions([], { query: 'something' }), []);
  assert.equal(JSON.stringify(questions), original);
});
