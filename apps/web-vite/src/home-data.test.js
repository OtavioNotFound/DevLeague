import test from 'node:test';
import assert from 'node:assert/strict';
import { homeDrafts, loadHomeEducation } from './home-data.js';

test('RF-EDITOR-001 home resumes only current problem versions and actual draft timestamps', () => {
  const catalog=[{id:'one',versionId:'v2',title:'Current'}];
  const drafts=[{problemId:'one',problemVersionId:'v1',updatedAt:'2026-12-09',source:'not metadata'},{problemId:'one',problemVersionId:'v2',language:'python',updatedAt:'2026-12-08'},{problemId:'one',problemVersionId:'v2',language:'javascript',updatedAt:'2026-12-09'}];
  const result=homeDrafts(catalog,drafts);
  assert.equal(result.length,2);
  assert.equal(result[0].language,'javascript');
  assert.equal(result[0].problem.title,'Current');
});
test('PI-SEC-001 home with no institutional membership neither requests classroom data nor invents a role',async () => {
  const result=await loadHomeEducation({workspace:async () => ({memberships:[]})});
  assert.equal(result.membership,undefined);
  assert.equal(result.classroom,null);
  assert.equal(result.reviews,null);
  assert.deepEqual(result.activities,[]);
});
test('PI-EDU-001 student home derives only own progress and never requests teacher submissions',async () => {
  const membership={organizationId:'org',role:'STUDENT',classrooms:[{classroomId:'class',name:'My class'}]};
  const calls=[];
  const result=await loadHomeEducation({workspace:async()=>({memberships:[membership]}),progress:async scope=>{calls.push(scope);return [{assignmentId:'a',title:'One',submittedAt:'today'},{assignmentId:'b',title:'Two',feedbackReleasedAt:'today'}];}});
  assert.deepEqual(calls,[{organizationId:'org',classroomId:'class'}]);
  assert.equal(result.reviews,null);
  assert.deepEqual(result.activities.map(a=>a.state),['Aguardando revisão','Feedback disponível']);
});
test('PI-EDU-001 teacher home lists scoped activities without an N+1 request or invented pending count',async () => {
  const membership={organizationId:'org',role:'TEACHER',classrooms:[{classroomId:'class'}]};
  const result=await loadHomeEducation({workspace:async()=>({memberships:[membership]}),classroom:async()=>({assignments:[{assignmentId:'a',title:'Draft',configuration:{}},{assignmentId:'b',title:'Published',publishedAt:'today'}]}),submissions:async scope=>scope.assignmentId==='a'?[]:[{feedback:null},{feedback:{releasedAt:'today'}},{feedback:{releasedAt:null}}]});
  assert.equal(result.reviews,null);
  assert.deepEqual(result.activities.map(a=>a.state),['Rascunho','Publicada']);
});
test('PI-SEC-001 classroom failure is an error, never a false empty institutional state',async () => {
  const membership={organizationId:'org',role:'TEACHER',classrooms:[{classroomId:'class'}]};
  await assert.rejects(()=>loadHomeEducation({workspace:async()=>({memberships:[membership]}),classroom:async()=>{throw Error('offline');}}),/offline/);
});
