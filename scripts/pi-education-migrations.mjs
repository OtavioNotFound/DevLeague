import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import {
  createDatabase,
  closeDatabase,
  migrate
} from '../packages/persistence/dist/index.js';
const results = [];
for (const [mode, url] of [
  ['fresh', process.env.PI_EMPTY_TEST_DATABASE_URL],
  ['upgrade0015', process.env.PI_UPGRADE_TEST_DATABASE_URL]
]) {
  const u = new URL(url);
  if (
    u.hostname !== '127.0.0.1' ||
    !u.port ||
    !u.username ||
    !/_test_/.test(u.pathname)
  )
    throw Error('Disposable database required');
  const db = createDatabase(url);
  try {
    const [initial] =
      await db`select to_regclass('devleague.schema_migration') as ledger`;
    assert.equal(initial.ledger, null);
    let sentinel, legacyScope;
    if (mode === 'upgrade0015') {
      await db.unsafe(
        'create schema devleague;create table devleague.schema_migration(version text primary key,checksum text not null,applied_at timestamptz not null default clock_timestamp())'
      );
      const dir = new URL(
        '../packages/persistence/src/migrations/',
        import.meta.url
      );
      for (const file of (await readdir(dir))
        .filter((x) => /^\d+_.*\.sql$/.test(x) && x < '0016_')
        .sort()) {
        const sql = await readFile(new URL(file, dir), 'utf8');
        await db.begin(async (tx) => {
          await tx.unsafe(sql);
          await tx`insert into devleague.schema_migration(version,checksum)values(${file},${createHash('sha256').update(sql).digest('hex')})`;
        });
      }
      const [{ count }] =
        await db`select count(*)::int as count from devleague.schema_migration`;
      assert.equal(count, 15);
      sentinel = randomUUID();
      await db`insert into devleague.app_user(id)values(${sentinel})`;
      const org = randomUUID(),
        room = randomUUID(),
        assignment = randomUUID();
      legacyScope = { org, room, assignment };
      await db`insert into devleague.education_organization(id,name)values(${org},'Legacy synthetic')`;
      await db`insert into devleague.education_membership(organization_id,user_id,role)values(${org},${sentinel},'TEACHER')`;
      await db`insert into devleague.education_classroom(organization_id,id,teacher_id,name)values(${org},${room},${sentinel},'Legacy room')`;
      await db`insert into devleague.education_assignment(organization_id,classroom_id,id)values(${org},${room},${assignment})`;
      await db`insert into devleague.education_assignment_version(organization_id,classroom_id,assignment_id,version,title,instructions,published_at)values(${org},${room},${assignment},1,'Legacy exercise','Unchanged',clock_timestamp())`;
    }
    const applied = await migrate(db);
    assert.ok(
      applied.some(
        (x) => x.version === '0016_education_assignment_types.sql' && x.applied
      )
    );
    assert.ok((await migrate(db)).every((x) => !x.applied));
    if (sentinel)
      assert.equal(
        (await db`select id from devleague.app_user where id=${sentinel}`)
          .length,
        1
      );
    if (legacyScope) {
      const [legacy] =
        await db`select configuration,title,instructions from devleague.education_assignment_version where organization_id=${legacyScope.org} and assignment_id=${legacyScope.assignment}`;
      assert.equal(legacy.configuration.type, 'coding_exercise');
      assert.equal(legacy.instructions, 'Unchanged');
      await assert.rejects(
        () =>
          db`update devleague.education_assignment_version set title='Forbidden' where organization_id=${legacyScope.org}`
      );
    }
    const [columns] =
      await db`select count(*)::int as count from information_schema.columns where table_schema='devleague' and table_name='education_assignment_version' and column_name='configuration'`;
    assert.equal(columns.count, 1);
    results.push({
      mode,
      status: 'PASS',
      checks: [
        'new ledger precondition',
        'migration0016 applied',
        'checksum/idempotent migrator',
        'existing user preserved on upgrade',
        'configuration column exists'
      ]
    });
  } finally {
    await closeDatabase(db);
  }
}
console.log(JSON.stringify({ status: 'PASS', results }));
