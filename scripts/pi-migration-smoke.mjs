import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const req = createRequire(
    new URL('../packages/persistence/package.json', import.meta.url)
  ),
  postgres = req('postgres');
const urls = [
  process.env.PI_EMPTY_TEST_DATABASE_URL,
  process.env.PI_UPGRADE_TEST_DATABASE_URL,
  process.env.PI_TALENT_UPGRADE_TEST_DATABASE_URL
].filter(Boolean);
if (!urls[0] || !urls[1] || urls[0] === urls[1])
  throw Error('Provide two distinct NEW disposable databases.');
const source = new URL(
    '../packages/persistence/src/migrations/',
    import.meta.url
  ),
  expected = '0014_education_persistence.sql';
const results = [];
for (const [index, url] of urls.entries()) {
  const u = new URL(url);
  if (
    !['postgres:', 'postgresql:'].includes(u.protocol) ||
    u.hostname !== '127.0.0.1' ||
    !u.port ||
    !u.username ||
    !/_test(?:_|$)/.test(u.pathname) ||
    u.search ||
    u.hash
  )
    throw Error('Unsafe disposable database target');
  const db = postgres(url, { onnotice: () => {} });
  const mode =
    index === 2
      ? 'talent-upgrade-0014'
      : index
        ? 'upgrade-0013'
        : 'fresh-install';
  try {
    const [{ exists }] =
      await db`select to_regclass('devleague.schema_migration') is not null as exists`;
    assert.equal(
      exists,
      false,
      'Target must be NEW, not a previously migrated database'
    );
    let sentinel;
    if (index) {
      await db.unsafe(
        'create schema devleague; create table devleague.schema_migration(version text primary key,checksum text not null,applied_at timestamptz not null default clock_timestamp())'
      );
      for (const file of (await readdir(source))
        .filter(
          (n) =>
            /^\d+_.+\.sql$/.test(n) &&
            (index === 2 ? n <= expected : n < expected)
        )
        .sort()) {
        const sql = await readFile(new URL(file, source), 'utf8'),
          digest = createHash('sha256').update(sql).digest('hex');
        await db.begin(async (tx) => {
          await tx.unsafe(sql);
          await tx`insert into devleague.schema_migration(version,checksum)values(${file},${digest})`;
        });
      }
      const ledger =
        await db`select version from devleague.schema_migration order by version`;
      assert.equal(
        ledger.at(-1).version,
        index === 2
          ? '0014_education_persistence.sql'
          : '0013_match_ready_check.sql'
      );
      assert.equal(ledger.length, index === 2 ? 14 : 13);
      sentinel = randomUUID();
      await db`insert into devleague.app_user(id)values(${sentinel})`;
    }
    const result = await new Promise((resolve, reject) => {
      const p = spawn(
        'pnpm',
        [
          '--filter',
          '@devleague/persistence',
          'exec',
          'vitest',
          'run',
          '--no-file-parallelism',
          ...(index === 2
            ? ['src/talent/talent-store.integration.test.ts']
            : [
                'src/education/education-store.integration.test.ts',
                'src/talent/talent-store.integration.test.ts'
              ])
        ],
        {
          cwd: new URL('../', import.meta.url),
          env: {
            PATH: process.env.PATH,
            HOME: process.env.HOME,
            USER: process.env.USER,
            LANG: process.env.LANG,
            TEST_DATABASE_URL: url
          },
          stdio: ['ignore', 'pipe', 'pipe']
        }
      );
      let output = '';
      p.stdout.on('data', (b) => {
        output += b;
      });
      p.stderr.on('data', (b) => {
        output += b;
      });
      p.once('error', reject);
      p.once('exit', (code) => resolve({ code, output }));
    });
    assert.equal(result.code, 0, result.output);
    assert.match(result.output, index === 2 ? /4 passed/ : /10 passed/);
    assert.doesNotMatch(result.output, /\d+ skipped/);
    const ledger =
      await db`select version from devleague.schema_migration order by version`;
    assert.equal(ledger.at(-1).version, '0015_talent_pilot.sql');
    assert.equal(ledger.length, 15);
    assert.ok(ledger.some((x) => x.version === expected));
    if (sentinel)
      assert.equal(
        (await db`select id from devleague.app_user where id=${sentinel}`)
          .length,
        1
      );
    results.push({
      mode,
      status: 'PASS',
      tests: index === 2 ? 4 : 10,
      precondition:
        index === 2
          ? 'exactly 0014 with existing sentinel identity'
          : index
            ? 'exactly 0013 with existing sentinel identity'
            : 'no devleague migration ledger',
      after:
        '0014 and 0015 applied; checksums, reapplication and domain assertions passed',
      checks: [
        'tenant/resource isolation',
        'submission uniqueness',
        'draft feedback hidden',
        'released feedback visible'
      ]
    });
  } finally {
    await db.end();
  }
}
console.log(
  JSON.stringify({
    status: 'PASS',
    results,
    scope: 'new disposable loopback databases; retained, no drop/truncate'
  })
);
