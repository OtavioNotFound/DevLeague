import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPreview, student, teacher, transition, viewPreview } from './education.js';

function setup() {
  const classroom = transition(initialPreview(), teacher, { type: 'createClassroom', name: 'Algoritmos' });
  const activity = transition(classroom.state, teacher, {
    type: 'createAssignment', classroomId: classroom.id, title: 'Busca linear', instructions: 'Descreva o algoritmo.'
  });
  return { draft: activity.state, resource: { classroomId: classroom.id, assignmentId: activity.id } };
}

test('PI-EDU-001 preview validates classroom, assignment and publication fields', () => {
  assert.ok(transition(initialPreview(), teacher, { type: 'createClassroom', name: '  ' }).errors.name);
  const { draft, resource } = setup();
  assert.ok(transition(draft, teacher, {
    ...resource, type: 'createAssignment', title: 'x'.repeat(101), instructions: ' '
  }).errors.instructions);
  const invalid = { ...draft, assignments: [{ ...draft.assignments[0], instructions: ' ' }] };
  assert.ok(transition(invalid, teacher, { ...resource, type: 'publishAssignment' }).errors.instructions);
  assert.ok(transition(draft, student, { ...resource, type: 'publishAssignment' }).errors.form);
  assert.deepEqual(viewPreview(draft, student).assignments, []);
  const { state } = transition(draft, teacher, { ...resource, type: 'publishAssignment' });
  assert.equal(viewPreview(state, student).assignments[0].published, true);
  assert.equal(draft.assignments[0].published, false);
});

test('PI-EDU-001 preview accepts one text submission from the linked student on a published activity', () => {
  const { draft, resource } = setup();
  const answer = { ...resource, type: 'submitAnswer', answer: '  Percorra a lista.  ' };
  const outsider = { ...student, id: 'outro-aluno' };
  assert.ok(transition(draft, student, answer).errors.form);
  const { state } = transition(draft, teacher, { ...resource, type: 'publishAssignment' });
  assert.ok(transition(state, outsider, answer).errors.form);
  assert.ok(transition(state, teacher, answer).errors.form);
  assert.ok(transition(state, student, { ...answer, classroomId: -1 }).errors.form);
  assert.ok(transition(state, student, { ...answer, answer: '  ' }).errors.answer);
  const submitted = transition(state, student, { ...answer, studentId: outsider.id }).state;
  assert.equal(submitted.submissions[0].studentId, student.id);
  assert.equal(submitted.submissions[0].answer, 'Percorra a lista.');
  assert.deepEqual(viewPreview(submitted, outsider).submissions, []);
  assert.ok(transition(submitted, student, answer).errors.form);
});

test('PI-EDU-001 preview keeps manual feedback private until the teacher releases it', () => {
  const { draft, resource } = setup();
  const publish = { ...resource, type: 'releaseFeedback' };
  const review = { ...resource, type: 'saveFeedback', feedback: 'Explique o caso vazio.' };
  const { state } = transition(draft, teacher, { ...resource, type: 'publishAssignment' });
  assert.ok(transition(state, teacher, review).errors.form);
  const submitted = transition(state, student, { ...resource, type: 'submitAnswer', answer: 'Percorra a lista.' }).state;
  assert.ok(transition(submitted, teacher, publish).errors.form);
  assert.ok(transition(submitted, teacher, { ...review, feedback: ' ' }).errors.feedback);
  assert.ok(transition(submitted, student, review).errors.form);
  const saved = transition(submitted, teacher, review).state;
  assert.deepEqual(viewPreview(saved, teacher).submissions[0].feedback, { text: review.feedback, released: false });
  assert.equal(viewPreview(saved, student).submissions[0].feedback, null);
  assert.ok(transition(saved, student, publish).errors.form);
  const released = transition(saved, teacher, publish).state;
  assert.deepEqual(viewPreview(released, student).submissions[0].feedback, { text: review.feedback, released: true });
  assert.ok(transition(released, teacher, review).errors.form);
  assert.ok(transition(released, teacher, publish).errors.form);
});
