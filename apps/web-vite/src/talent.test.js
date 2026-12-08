import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initialTalent,
  talentReviewer as r,
  talentCandidate as c,
  talentTransition as act,
  talentView
} from './talent.js';
const setup = () => {
  let s = initialTalent();
  s = act(s, r, { type: 'workspace', name: 'Empresa teste' }).state;
  s = act(
    s,
    r,
    {
      type: 'assessment',
      title: 'Soma',
      instructions: 'Descreva uma solução.',
      criteria: 'Clareza e correção'
    },
    () => 'assessment-a'
  ).state;
  return s;
};
const action = (s, actor, type, extra = {}) =>
  act(s, actor, { assessmentId: 'assessment-a', type, ...extra });
test('Talent complete human-review workflow requires invitation and explicit consent; feedback is private until published', () => {
  let s = setup();
  assert.equal(talentView(s, c).assessments.length, 0);
  s = action(s, r, 'publish').state;
  s = action(s, r, 'invite', { candidateId: c.id }).state;
  assert.ok(action(s, c, 'submit', { body: 'solution' }).error);
  s = action(s, c, 'consent', { allowed: true }).state;
  s = action(s, c, 'submit', { body: 'solution' }).state;
  assert.ok(action(s, c, 'submit', { body: 'duplicate' }).error);
  s = action(s, r, 'feedback', {
    candidateId: c.id,
    body: 'Manual feedback'
  }).state;
  assert.equal(talentView(s, c).feedback.length, 0);
  s = action(s, r, 'release', { candidateId: c.id }).state;
  assert.equal(talentView(s, c).feedback[0].body, 'Manual feedback');
  assert.equal(s.rating, undefined);
});
test('Talent tenant isolation and candidate ownership reject known IDs and unauthorized review', () => {
  const s = setup();
  const other = { ...r, tenantId: 'company-b' };
  assert.ok(action(s, other, 'publish').error);
  assert.equal(talentView(s, other).assessments.length, 0);
  assert.ok(action(s, c, 'publish').error);
});
test('revocation prevents further processing and discards own preview submission and feedback', () => {
  let s = setup();
  s = action(s, r, 'publish').state;
  s = action(s, r, 'invite', { candidateId: c.id }).state;
  s = action(s, c, 'consent', { allowed: true }).state;
  s = action(s, c, 'submit', { body: 'solution' }).state;
  s = action(s, r, 'feedback', { candidateId: c.id, body: 'draft' }).state;
  s = action(s, c, 'consent', { allowed: false }).state;
  assert.equal(s.submissions.length, 0);
  assert.equal(s.feedback.length, 0);
  assert.ok(action(s, r, 'release', { candidateId: c.id }).error);
  assert.ok(action(s, c, 'submit', { body: 'new' }).error);
});
