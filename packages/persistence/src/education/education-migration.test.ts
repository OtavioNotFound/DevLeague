import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const migration = new URL('../migrations/0014_education_persistence.sql', import.meta.url);

describe('Education migration contract', () => {
  it('PI-SEC-001 constrains classroom ownership and enrollment to roles in the same organization', async () => {
    const sql = await readFile(migration, 'utf8');
    expect(sql).toContain('foreign key (organization_id, teacher_id, teacher_role)');
    expect(sql).toContain("teacher_role text generated always as ('TEACHER'::text) stored");
    expect(sql).toContain('foreign key (organization_id, student_id, student_role)');
    expect(sql).toContain("student_role text generated always as ('STUDENT'::text) stored");
  });

  it('PI-EDU-001 allows one delivery per assignment and binds it to enrollment and publication', async () => {
    const sql = await readFile(migration, 'utf8');
    const submission = sql.slice(
      sql.indexOf('create table devleague.education_submission'),
      sql.indexOf('create table devleague.education_feedback')
    );
    expect(submission).toContain('primary key (organization_id, classroom_id, assignment_id, student_id)');
    expect(submission).toContain('foreign key (organization_id, classroom_id, student_id)');
    expect(submission).toContain('requires_published boolean generated always as (true) stored');
    expect(submission).toContain('assignment_id, version, is_published');
  });
});
