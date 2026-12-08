import { assignmentConfig } from './assignment-config.js';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EducationStore, closeDatabase, createDatabase, migrate } from '../index.js';
import type { Database, EducationActor, EducationAssignmentScope } from '../index.js';

function assertDisposableEducationDatabase(connectionUrl: string): string {
  const message = 'TEST_DATABASE_URL must name a disposable loopback PostgreSQL test database with an explicit port and user.';
  let target: URL;
  try {
    target = new URL(connectionUrl);
  } catch {
    throw new Error(message);
  }

  const databaseName = target.pathname.slice(1);
  if (
    !['postgres:', 'postgresql:'].includes(target.protocol)
    || !['localhost', '127.0.0.1'].includes(target.hostname)
    || !target.port
    || !target.username
    || target.search
    || target.hash
    || !/^[a-z0-9_]*[a-z0-9]_(?:test|tests)(?:_[a-z0-9]+)*$/.test(databaseName)
  ) {
    throw new Error(message);
  }
  return databaseName;
}

describe('Education PostgreSQL test target contract', () => {
  it('PI-SEC-001 admits only an explicitly named disposable loopback database', () => {
    expect(assertDisposableEducationDatabase('postgresql://tester@127.0.0.1:55432/devleague_test_edu'))
      .toBe('devleague_test_edu');

    for (const unsafe of [
      'not a URL',
      'postgresql://tester@db.example:5432/devleague_test',
      'postgresql://tester@127.0.0.1:5432/devleague',
      'postgresql://tester@127.0.0.1:5432/postgres',
      'postgresql://tester@127.0.0.1/devleague_test',
      'postgresql://127.0.0.1:55432/devleague_test',
      'postgresql://tester@127.0.0.1:5432/devleague_test?host=db.example',
      'postgresql://tester@127.0.0.1,db.example:5432/devleague_test'
    ]) {
      expect(() => assertDisposableEducationDatabase(unsafe)).toThrow('disposable loopback');
    }
  });
});

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const migration = '0014_education_persistence.sql';
const draft = { title: 'Atividade sintética', instructions: 'Descreva a solução.' };
const accessDenied = { code: 'EDUCATION_ACCESS_DENIED' };
const conflict = { code: 'EDUCATION_CONFLICT' };

describe.skipIf(!testDatabaseUrl)('EducationStore with disposable PostgreSQL', () => {
  let database: Database | undefined;
  let db: Database;
  let store: EducationStore;
  const organizationId = randomUUID();
  const otherOrganizationId = randomUUID();
  const teacher = actor();
  const otherTeacher = actor();
  const outsideTeacher = actor();
  const student = actor();
  const peer = actor();
  const unenrolled = actor();
  const outsider = actor();
  const actors = [teacher, otherTeacher, outsideTeacher, student, peer, unenrolled, outsider];

  beforeAll(async () => {
    if (!testDatabaseUrl) throw new Error('TEST_DATABASE_URL is required.');
    const databaseName = assertDisposableEducationDatabase(testDatabaseUrl);
    database = db = createDatabase(testDatabaseUrl, 5);
    const [target] = await db<{ databaseName: string; serverAddress: string }[]>`
      select current_database() as database_name, host(inet_server_addr()) as server_address
    `;
    if (target?.databaseName !== databaseName || !['127.0.0.1', '::1'].includes(target.serverAddress)) {
      throw new Error('PostgreSQL did not identify itself as the expected disposable loopback test database.');
    }

    const [previous] = await db<{ hasUsers: boolean }[]>`
      select to_regclass('devleague.app_user') is not null as has_users
    `;
    if (previous?.hasUsers) {
      await db`insert into devleague.app_user (id) values (${teacher.userId})`;
    }
    const migrations = await migrate(db);
    expect(migrations.some(({ version }) => version === migration)).toBe(true);

    if (previous?.hasUsers) {
      const [identity] = await db`select id from devleague.app_user where id = ${teacher.userId}`;
      expect(identity?.id).toBe(teacher.userId);
    }
    await db.begin(async (sql) => {
      for (const { userId } of actors) {
        await sql`insert into devleague.app_user (id) values (${userId}) on conflict (id) do nothing`;
      }
      await sql`
        insert into devleague.education_organization (id, name)
        values (${organizationId}, 'Organização A'), (${otherOrganizationId}, 'Organização B')
      `;
      await sql`
        insert into devleague.education_membership (organization_id, user_id, role)
        values
          (${organizationId}, ${teacher.userId}, 'TEACHER'),
          (${organizationId}, ${otherTeacher.userId}, 'TEACHER'),
          (${organizationId}, ${student.userId}, 'STUDENT'),
          (${organizationId}, ${peer.userId}, 'STUDENT'),
          (${organizationId}, ${unenrolled.userId}, 'STUDENT'),
          (${otherOrganizationId}, ${outsideTeacher.userId}, 'TEACHER'),
          (${otherOrganizationId}, ${outsider.userId}, 'STUDENT')
      `;
    });
    store = new EducationStore(db);
  });

  afterAll(async () => {
    if (!database) return;
    try {
      if (store) {
        await db.begin(async (sql) => {
          for (const tenant of [organizationId, otherOrganizationId]) {
            await sql`delete from devleague.education_submission where organization_id = ${tenant}`;
            await sql`delete from devleague.education_classroom where organization_id = ${tenant}`;
            await sql`delete from devleague.education_organization where id = ${tenant}`;
          }
          await sql`delete from devleague.app_user where id in ${sql(actors.map(({ userId }) => userId))}`;
        });
      }
    } finally {
      await closeDatabase(database);
    }
  });

  it('PI-EDU-001 reapplying the migration runner preserves data and checksums', async () => {
    const results = await migrate(db);
    expect(results.find(({ version }) => version === migration)).toMatchObject({ applied: false });
    expect(results.every(({ applied }) => !applied)).toBe(true);
  });

  it('PI-SEC-001 denies known cross-tenant IDs, non-owners, inactive actors and spoofed roles', async () => {
    const scope = await publishedAssignment();
    const otherClass = await store.createClassroom(outsideTeacher, otherOrganizationId, 'Turma B');
    await store.enrollStudent(outsideTeacher, otherClass, outsider.userId);
    const wrongTenant = { ...scope, organizationId: otherOrganizationId };

    await expect(store.listSubmissions(outsideTeacher, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.listSubmissions(outsideTeacher, wrongTenant)).rejects.toMatchObject(accessDenied);
    await expect(store.listSubmissions(otherTeacher, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.readStudentAssignment(outsider, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.readStudentProgress(outsider, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.readStudentProgress(outsider, wrongTenant)).rejects.toMatchObject(accessDenied);
    await expect(store.readOwnedClassroom(outsideTeacher, wrongTenant)).rejects.toMatchObject(accessDenied);
    await expect(store.readOwnedClassroom(student, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.readStudentAssignment(outsider, { ...otherClass, assignmentId: scope.assignmentId }))
      .rejects.toMatchObject(accessDenied);
    await expect(store.enrollStudent(teacher, scope, outsider.userId)).rejects.toMatchObject(accessDenied);
    await expect(store.saveFeedback(outsideTeacher, scope, student.userId, 'Texto')).rejects.toMatchObject(accessDenied);
    await expect(store.releaseFeedback(otherTeacher, scope, student.userId)).rejects.toMatchObject(accessDenied);

    const spoofedTeacher = { ...student, role: 'TEACHER' };
    const spoofedStudent = { ...teacher, role: 'STUDENT' };
    await expect(store.createClassroom(spoofedTeacher, organizationId, 'Turma')).rejects.toMatchObject(accessDenied);
    await expect(store.publishAssignment(spoofedTeacher, scope, 1)).rejects.toMatchObject(accessDenied);
    await expect(store.submit(spoofedStudent, scope, 1, 'Texto')).rejects.toMatchObject(accessDenied);
    await expect(store.listPublishedAssignments(actor(), scope)).rejects.toMatchObject(accessDenied);

    await db`update devleague.app_user set status = 'SUSPENDED' where id = ${student.userId}`;
    try {
      await expect(store.readStudentAssignment(student, scope)).rejects.toMatchObject(accessDenied);
    } finally {
      await db`update devleague.app_user set status = 'ACTIVE' where id = ${student.userId}`;
    }
  });

  it('PI-SEC-001 denies unenrolled students and enforces tenant, role and publication foreign keys', async () => {
    const classroom = await store.createClassroom(teacher, organizationId, 'Turma piloto');
    const { assignmentId } = await store.createAssignment(teacher, classroom, draft);
    const scope = { ...classroom, assignmentId };
    await store.enrollStudent(teacher, scope, student.userId);
    await expect(store.listPublishedAssignments(unenrolled, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.readStudentAssignment(unenrolled, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.submit(unenrolled, scope, 1, 'Texto')).rejects.toMatchObject(accessDenied);
    await expect(db`
      insert into devleague.education_enrollment (organization_id, classroom_id, student_id)
      values (${organizationId}, ${scope.classroomId}, ${outsider.userId})
    `).rejects.toMatchObject({ code: '23503' });
    await expect(db`
      insert into devleague.education_enrollment (organization_id, classroom_id, student_id)
      values (${organizationId}, ${scope.classroomId}, ${otherTeacher.userId})
    `).rejects.toMatchObject({ code: '23503' });
    await expect(db`
      insert into devleague.education_submission (organization_id, classroom_id, assignment_id, student_id, assignment_version, body)
      values (${organizationId}, ${scope.classroomId}, ${scope.assignmentId}, ${student.userId}, 1, 'Texto')
    `).rejects.toMatchObject({ code: '23503' });

    await expect(store.listPublishedAssignments(student, scope)).resolves.toEqual([]);
    await expect(store.readStudentProgress(student, scope)).resolves.toEqual([]);
    await expect(store.readStudentProgress(unenrolled, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.readStudentAssignment(student, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.submit(student, scope, 1, 'Texto')).rejects.toMatchObject(accessDenied);
    await store.publishAssignment(teacher, scope, 1);
    await expect(store.readStudentAssignment(unenrolled, scope)).rejects.toMatchObject(accessDenied);
    await expect(store.submit(unenrolled, scope, 1, 'Texto')).rejects.toMatchObject(accessDenied);
  });

  it('PI-EDU-001 publishes immutable versions and keeps a delivery bound to its original version', async () => {
    const scope = await publishedAssignment();
    const original = await store.publishAssignment(teacher, scope, 1);
    expect(original).toMatchObject({ ...draft, version: 1 });
    expect(original.publishedAt).toBeInstanceOf(Date);
    await expect(store.saveDraft(teacher, scope, 1, { ...draft, title: 'Alterada' })).rejects.toMatchObject(conflict);
    await expect(db`
      update devleague.education_assignment_version set title = 'Alterada'
      where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
        and assignment_id = ${scope.assignmentId} and version = 1
    `).rejects.toMatchObject({ code: '23514' });

    await store.submit(student, scope, 1, 'Entrega v1');
    await store.saveDraft(teacher, scope, 2, { ...draft, title: 'Versão 2 preliminar' });
    await store.saveDraft(teacher, scope, 2, { ...draft, title: 'Versão 2 final' });
    await expect(new EducationStore(db).readOwnedClassroom(teacher, scope)).resolves.toMatchObject({
      classroomId: scope.classroomId,
      name: 'Turma piloto',
      enrollments: [{ studentId: student.userId }],
      assignments: [{ assignmentId: scope.assignmentId, version: 2, publishedAt: null }]
    });
    await expect(store.readStudentProgress(student, scope)).resolves.toMatchObject([
      { assignmentId: scope.assignmentId, publishedVersion: 1, submittedVersion: 1, feedbackReleasedAt: null }
    ]);
    await expect(store.listPublishedAssignments(student, scope)).resolves.toEqual([original]);
    await expect(store.readStudentAssignment(student, scope, 2)).rejects.toMatchObject(accessDenied);

    const second = await store.publishAssignment(teacher, scope, 2);
    expect(second).toMatchObject({ version: 2, title: 'Versão 2 final' });
    await expect(store.publishAssignment(teacher, scope, 2)).resolves.toEqual(second);
    await expect(store.readStudentAssignment(student, scope, 1)).resolves.toMatchObject({ assignment: original });
    await expect(store.readStudentAssignment(student, scope)).resolves.toMatchObject({
      assignment: second,
      submission: { assignmentVersion: 1, body: 'Entrega v1' }
    });
    await store.enrollStudent(teacher, scope, peer.userId);
    await expect(store.submit(peer, scope, 1, 'Entrega atrasada')).rejects.toMatchObject(conflict);
    await expect(store.submit(student, scope, 2, 'Duplicada em outra versão')).rejects.toMatchObject(conflict);
  });

  it('PI-EDU-001 allows one concurrent submission and exposes only own released feedback', async () => {
    const scope = await publishedAssignment();
    await store.enrollStudent(teacher, scope, peer.userId);
    const attempts = await Promise.allSettled([
      store.submit(student, scope, 1, 'Primeira tentativa'),
      store.submit(student, scope, 1, 'Segunda tentativa')
    ]);
    const accepted = attempts.filter((attempt) => attempt.status === 'fulfilled');
    expect(accepted).toHaveLength(1);
    const duplicate = attempts.filter((attempt) => attempt.status === 'rejected');
    expect(duplicate).toMatchObject([{ reason: conflict }]);
    const submission = accepted[0]?.value;
    expect(submission).toBeDefined();

    await expect(store.releaseFeedback(teacher, scope, student.userId)).rejects.toMatchObject(conflict);
    await store.saveFeedback(teacher, scope, student.userId, 'Rascunho');
    await expect(store.listSubmissions(teacher, scope)).resolves.toEqual([
      { submission, configuration: assignmentConfig(), feedback: { body: 'Rascunho', releasedAt: null, assessment: null } }
    ]);
    await expect(store.readStudentAssignment(student, scope)).resolves.toMatchObject({ submission, feedback: null });
    const [progress] = await store.readStudentProgress(student, scope);
    expect(progress?.publishedAt).toBeInstanceOf(Date);
    expect(progress).toEqual({
      assignmentId: scope.assignmentId,
      title: draft.title,
      configuration: assignmentConfig(),
      publishedVersion: 1,
      publishedAt: progress?.publishedAt,
      submittedVersion: 1,
      submittedAt: submission?.submittedAt,
      feedbackReleasedAt: null
    });
    await store.saveFeedback(teacher, scope, student.userId, 'Feedback manual');
    const released = await store.releaseFeedback(teacher, scope, student.userId);
    expect(released.body).toBe('Feedback manual');
    expect(released.releasedAt).toBeInstanceOf(Date);
    await expect(store.releaseFeedback(teacher, scope, student.userId)).resolves.toEqual(released);
    await expect(store.saveFeedback(teacher, scope, student.userId, 'Alteração')).rejects.toMatchObject(conflict);
    await expect(new EducationStore(db).readStudentAssignment(student, scope))
      .resolves.toMatchObject({ submission, feedback: released });
    await expect(store.readStudentAssignment(peer, scope)).resolves.toMatchObject({ submission: null, feedback: null });
    await expect(store.readStudentProgress(student, scope)).resolves.toMatchObject([
      { submittedVersion: 1, feedbackReleasedAt: released.releasedAt }
    ]);
    await expect(store.readStudentProgress(peer, scope)).resolves.toMatchObject([
      { submittedVersion: null, submittedAt: null, feedbackReleasedAt: null }
    ]);
  });

  async function publishedAssignment(): Promise<EducationAssignmentScope> {
    const classroom = await store.createClassroom(teacher, organizationId, 'Turma piloto');
    const { assignmentId } = await store.createAssignment(teacher, classroom, draft);
    const scope = { ...classroom, assignmentId };
    await store.enrollStudent(teacher, scope, student.userId);
    await store.publishAssignment(teacher, scope, 1);
    return scope;
  }
});

function actor(): EducationActor {
  return { userId: randomUUID() };
}
