// Requires a NEW disposable loopback test database. Never resets an existing schema.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import {
  createDatabase,
  closeDatabase,
  migrate
} from '../packages/persistence/dist/index.js';
const value = process.env.TEST_DATABASE_URL;
if (!value) throw new Error('New disposable TEST_DATABASE_URL required.');
const target = new URL(value);
if (
  target.hostname !== '127.0.0.1' ||
  !target.port ||
  !target.username ||
  target.search ||
  target.hash ||
  !/^[a-z0-9_]+_test(?:_[a-z0-9_]+)?$/.test(target.pathname.slice(1))
)
  throw new Error('Disposable loopback test database required.');
const db = createDatabase(value);
try {
  const [exists] =
    await db`select to_regnamespace('devleague') is not null as exists`;
  assert.equal(
    exists.exists,
    false,
    'Refusing to modify an existing devleague schema'
  );
  await db.unsafe(
    'create schema devleague; create table devleague.schema_migration (version text primary key, checksum text not null, applied_at timestamptz not null default clock_timestamp())'
  );
  const directory = new URL(
    '../packages/persistence/src/migrations/',
    import.meta.url
  );
  const previous = (await readdir(directory))
    .filter((name) => /^00\d\d_.+\.sql$/.test(name) && name < '0017_')
    .sort();
  assert.equal(previous.length, 16);
  for (const name of previous) {
    const text = await readFile(new URL(name, directory), 'utf8');
    await db.begin(async (sql) => {
      await sql.unsafe(text);
      await sql`insert into devleague.schema_migration(version,checksum) values (${name},${createHash('sha256').update(text).digest('hex')})`;
    });
  }
  const user = randomUUID(),
    organization = randomUUID();
  await db`insert into devleague.app_user(id) values (${user})`;
  await db`insert into devleague.education_organization(id,name) values (${organization},'Education preservation sentinel')`;
  const catalogBefore = await db`select id from devleague.problem order by id`;
  const result = await migrate(db);
  assert.deepEqual(
    result.filter((entry) => entry.applied).map((entry) => entry.version),
    ['0017_practice_drafts.sql']
  );
  assert.equal(
    (await db`select id from devleague.app_user where id=${user}`).length,
    1
  );
  assert.equal(
    (
      await db`select name from devleague.education_organization where id=${organization}`
    )[0].name,
    'Education preservation sentinel'
  );
  assert.deepEqual(
    await db`select id from devleague.problem order by id`,
    catalogBefore
  );
  assert.ok((await migrate(db)).every((entry) => !entry.applied));
  const report = {
    status: 'PASS',
    checks: [
      'upgrade from migrations 0001–0016 applies only 0017',
      'existing identity, Education and catalog data unchanged',
      'migration re-run verifies checksums and applies nothing'
    ]
  };
  await mkdir('output/playwright/standard-connected', { recursive: true });
  await writeFile(
    'output/playwright/standard-connected/migration-report.json',
    JSON.stringify(report, null, 2)
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await closeDatabase(db);
}
