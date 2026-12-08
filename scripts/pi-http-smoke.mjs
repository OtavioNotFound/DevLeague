import assert from 'node:assert/strict';
import { startFixture } from './pi-local-fixture.mjs';
const fixture = await startFixture();
let checks = 0;
async function request(who, path, method = 'GET', body, expected = 200) {
  const response = await fetch(fixture.origin + '/api/v1' + path, {
    method,
    headers: {
      ...(who ? { Authorization: `Bearer ${await fixture.sign(who)}` } : {}),
      'Content-Type': 'application/json',
      'X-Request-Id': 'pi-http-fixture'
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  assert.equal(response.status, expected, `${method} ${path}`);
  checks++;
  assert.equal(response.headers.get('x-request-id'), 'pi-http-fixture');
  return response.status === 204 ? null : response.json();
}
try {
  await request(null, '/education/workspace', 'GET', undefined, 401);
  const before = await request('student', '/education/workspace');
  assert.equal(before.memberships[0].classrooms.length, 0);
  const base = `/education/organizations/${fixture.organizationId}/classrooms`;
  const c = await request(
      'teacher',
      base,
      'POST',
      { name: 'Turma HTTP persistente' },
      201
    ),
    t = `${base}/${c.classroomId}`;
  await request('otherTeacher', t, 'GET', undefined, 404);
  await request(
    'teacher',
    `${t}/enrollments/${fixture.accounts.otherStudent.id}`,
    'PUT',
    {},
    404
  );
  await request(
    'teacher',
    `${t}/enrollments/${fixture.accounts.student.id}`,
    'PUT',
    {},
    204
  );
  const a = await request(
      'teacher',
      `${t}/assignments`,
      'POST',
      { title: 'Soma manual', instructions: 'Escreva a solução.' },
      201
    ),
    p = `${t}/assignments/${a.assignmentId}`;
  await request('student', p, 'GET', undefined, 404);
  await request('teacher', `${p}/publication`, 'PUT', { version: 1 });
  await request(
    'student',
    `${p}/submissions`,
    'POST',
    {
      version: 1,
      body: 'return a + b;',
      studentId: fixture.accounts.otherStudent.id
    },
    400
  );
  await request(
    'student',
    `${p}/submissions`,
    'POST',
    { version: 1, body: 'return a + b;' },
    201
  );
  await request(
    'student',
    `${p}/submissions`,
    'POST',
    { version: 1, body: 'duplicate' },
    409
  );
  await request('otherStudent', p, 'GET', undefined, 404);
  const feedback = `${p}/submissions/${fixture.accounts.student.id}/feedback`;
  await request('teacher', feedback, 'PUT', {
    body: 'Boa decomposição. Explique os casos limite.'
  });
  assert.equal((await request('student', p)).feedback, null);
  checks++;
  await request('teacher', `${feedback}/publication`, 'PUT', {});
  assert.equal(
    (await request('student', p)).feedback.body,
    'Boa decomposição. Explique os casos limite.'
  );
  checks++;
  assert.ok((await request('student', `${t}/progress`))[0].feedbackReleasedAt);
  checks++;
  assert.equal(
    (await request('student', '/education/workspace')).memberships[0]
      .classrooms[0].classroomId,
    c.classroomId
  );
  assert.equal((await request('teacher', t)).enrollments.length, 1);
  const persisted =
    await fixture.db`select body from devleague.education_submission where organization_id=${fixture.organizationId} and classroom_id=${c.classroomId} and student_id=${fixture.accounts.student.id}`;
  assert.equal(persisted[0].body, 'return a + b;');
  checks++;
  assert.deepEqual(await request(null, '/health'),{status:'ok',service:'devleague-api'});
  const deniedMe=await request(null,'/me','GET',undefined,401);assert.deepEqual(deniedMe.error,{code:'UNAUTHORIZED',message:'Bearer token ausente ou inválido.',requestId:'pi-http-fixture',retryable:false});
  const company = await request(
    'teacher',
    '/talent/companies',
    'POST',
    { name: 'Empresa HTTP A' },
    201
  );
  const otherCompany = await request(
    'otherTeacher',
    '/talent/companies',
    'POST',
    { name: 'Empresa HTTP B' },
    201
  );
  const talentBase = `/talent/companies/${company.companyId}/assessments`;
  const assessment = await request(
    'teacher',
    talentBase,
    'POST',
    {
      title: 'Avaliação manual',
      instructions: 'Descreva uma solução.',
      criteria: 'Clareza e correção.'
    },
    201
  );
  const ta = `${talentBase}/${assessment.assessmentId}`,
    tf = `${ta}/submissions/${fixture.accounts.student.id}/feedback`;
  await request('otherTeacher', `${ta}/publication`, 'PUT', {}, 404);
  await request(
    'teacher',
    `${ta}/invitations/${fixture.accounts.student.id}`,
    'PUT',
    {},
    409
  );
  await request('teacher', `${ta}/publication`, 'PUT', {});
  await request(
    'teacher',
    `${ta}/invitations/${fixture.accounts.student.id}`,
    'PUT',
    {},
    204
  );
  await request(
    'student',
    `${ta}/submissions`,
    'POST',
    { body: 'solution' },
    404
  );
  await request('student', `${ta}/consent`, 'PUT', { allowed: true });
  await request(
    'student',
    `${ta}/submissions`,
    'POST',
    { body: 'solution' },
    201
  );
  await request('student', `${ta}/submissions`, 'POST', { body: 'again' }, 409);
  await request('otherStudent', ta, 'GET', undefined, 404);
  await request('otherTeacher', `${ta}/submissions`, 'GET', undefined, 404);
  await request(
    'teacher',
    `/talent/companies/${otherCompany.companyId}/assessments/${assessment.assessmentId}/submissions`,
    'GET',
    undefined,
    404
  );
  await request('teacher', tf, 'PUT', { body: 'Feedback humano Talent' });
  assert.equal((await request('student', ta)).feedback, null);
  checks++;
  await request('teacher', `${tf}/publication`, 'PUT', {});
  assert.equal(
    (await request('student', ta)).feedback.body,
    'Feedback humano Talent'
  );
  checks++;
  await request('student', `${ta}/consent`, 'PUT', { allowed: false });
  assert.deepEqual(await request('teacher', `${ta}/submissions`), []);
  checks++;
  await request('teacher', `${tf}/publication`, 'PUT', {}, 404);
  assert.equal((await request('student', ta)).allowed, false);
  checks++;
  const persistedTalent =
    await fixture.db`select body from devleague.talent_submission where company_id=${company.companyId} and assessment_id=${assessment.assessmentId} and candidate_id=${fixture.accounts.student.id}`;
  assert.equal(persistedTalent[0].body, 'solution');
  checks++;
  const prior = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    await request('teacher', '/talent/workspace', 'GET', undefined, 404);
    await request('teacher', '/education/workspace', 'GET', undefined, 404);
  } finally {
    process.env.NODE_ENV = prior;
  }
  assert.equal(process.env.COMPETITIVE_EXECUTION_ENABLED, 'false');
  assert.equal(process.env.RANKED_MATCHMAKING_ENABLED, 'false');
  checks++;
  console.log(
    JSON.stringify({
      status: 'PASS',
      checks,
      verification:
        'HTTP real + PostgreSQL + JWT ES256 com JWKS local; não é Supabase hospedado',
      categories: [
        'identidades separadas',
        'matrícula',
        'publicação',
        'entrega única',
        'feedback privado/publicado',
        'autorização por recurso',
        'cross-tenant',
        'persistência',
        'portal HTTP',
        'Talent persistente',
        'convite e consentimento',
        'revogação e isolamento de empresas'
      ]
    })
  );
} finally {
  await fixture.close();
}
