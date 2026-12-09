import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activityState, activityDeadline, orderActivities } from './activity-presentation.js';
test('PI-EDU-001 pending work precedes already submitted work regardless of an earlier delivered deadline', () => {
  const items=[{id:'sent',state:'submitted',deadline:'2026-01-01'},{id:'feedback',state:'feedback'},{id:'later',state:'pending',deadline:'2026-12-20'},{id:'first',state:'pending',deadline:'2026-12-10'}];
  assert.deepEqual(orderActivities(items).map(x=>x.id),['first','later','feedback','sent']);
  assert.equal(items[0].id,'sent');
});
test('PI-EDU-001 feedback and submission labels are based on actual server fields, never inferred mastery', () => {
  assert.equal(activityState({}), 'pending');
  assert.equal(activityState({submittedAt:'2026-12-01'}),'submitted');
  assert.equal(activityState({submittedAt:'2026-12-01',feedbackReleasedAt:'2026-12-02'}),'feedback');
});
test('PI-EDU-001 deadline wording does not call an already submitted assignment overdue', () => {
  const now=Date.parse('2026-12-09T20:00:00Z');
  assert.match(activityDeadline('2026-12-08T12:00:00Z',false,now),/^Prazo encerrado:/);
  assert.match(activityDeadline('2026-12-08T12:00:00Z',true,now),/^Prazo:/);
  assert.equal(activityDeadline(null,false,now),'');
});
