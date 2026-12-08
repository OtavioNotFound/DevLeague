import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createDatabase,
  closeDatabase,
  migrate,
  PracticeDraftStore,
  type Database
} from '../index.js';
const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)('Standard drafts on disposable PostgreSQL', () => {
  let db: Database, store: PracticeDraftStore;
  const user = randomUUID(),
    other = randomUUID(),
    problem = randomUUID(),
    version = randomUUID();
  const scope = {
    userId: user,
    problemVersionId: version,
    language: 'javascript' as const
  };
  beforeAll(async () => {
    if (!url) throw Error('TEST_DATABASE_URL required');
    const target = new URL(url);
    if (
      target.hostname !== '127.0.0.1' ||
      !target.port ||
      !target.username ||
      target.search ||
      target.hash ||
      !/^[a-z0-9_]+_test(?:_[a-z0-9_]+)?$/.test(target.pathname.slice(1))
    )
      throw Error('Disposable loopback TEST_DATABASE_URL required');
    db = createDatabase(url);
    await migrate(db);
    store = new PracticeDraftStore(db);
    await db`insert into devleague.app_user(id) values (${user}), (${other})`;
    await db`insert into devleague.problem(id, slug, status) values (${problem}, ${problem}, 'PUBLISHED')`;
    await db`insert into devleague.problem_version(id, problem_id, version_number, title, practice_visible) values (${version}, ${problem}, 1, 'Standard test', true)`;
    await db`insert into devleague.starter_code(problem_version_id, language_key, source) values (${version}, 'javascript', 'starter'), (${version}, 'python', 'pass')`;
  });
  afterAll(async () => {
    if (db) {
      await db`delete from devleague.app_user where id in (${user}, ${other})`;
      await db`delete from devleague.starter_code where problem_version_id = ${version}`;
      await db`delete from devleague.problem_version where id = ${version}`;
      await db`delete from devleague.problem where id = ${problem}`;
      await closeDatabase(db);
    }
  });
  it('creates empty source, survives a new connection and isolates users and languages', async () => {
    expect(await store.get(scope)).toBeNull();
    const saved = await store.save(scope, { source: '', revision: 0 });
    expect(saved.source).toBe('');
    expect(saved.revision).toBe(1);
    const fresh = createDatabase(url!);
    try {
      expect((await new PracticeDraftStore(fresh).get(scope))?.source).toBe('');
    } finally {
      await closeDatabase(fresh);
    }
    expect(await store.get({ ...scope, userId: other })).toBeNull();
    expect(await store.get({ ...scope, language: 'python' })).toBeNull();
    await store.save(
      { ...scope, userId: other },
      { source: 'private B', revision: 0 }
    );
    expect((await store.get(scope))?.source).toBe('');
  });
  it('competing updates accept exactly one revision and never lose the winner', async () => {
    const result = await Promise.allSettled(
      ['A', 'B'].map((source) => store.save(scope, { source, revision: 1 }))
    );
    expect(result.filter((entry) => entry.status === 'fulfilled')).toHaveLength(
      1
    );
    const rejected = result.find((entry) => entry.status === 'rejected');
    expect(rejected?.reason).toMatchObject({ code: 'PRACTICE_DRAFT_CONFLICT' });
    expect((await store.get(scope))?.revision).toBe(2);
  });
  it('competing first saves also conflict atomically', async () => {
    const python = { ...scope, language: 'python' as const };
    const result = await Promise.allSettled(
      ['x', 'y'].map((source) => store.save(python, { source, revision: 0 }))
    );
    expect(result.filter((entry) => entry.status === 'fulfilled')).toHaveLength(
      1
    );
  });
  it('paginates metadata only, never sources or other owners', async () => {
    const first = await store.list(user, { limit: 1 });
    expect(first.items).toHaveLength(1);
    expect(first.nextCursor).toBeTruthy();
    expect(first.items[0]).not.toHaveProperty('source');
    expect(first.items[0]).not.toHaveProperty('userId');
    const next = await store.list(user, {
      limit: 1,
      cursor: first.nextCursor!
    });
    expect(next.items).toHaveLength(1);
    expect(next.nextCursor).toBeNull();
    expect(next.items[0]?.language).not.toBe(first.items[0]?.language);
  });
  it('rejects unavailable versions/languages and oversize UTF-8', async () => {
    await expect(
      store.save(
        { ...scope, problemVersionId: randomUUID() },
        { source: 'x', revision: 0 }
      )
    ).rejects.toMatchObject({ code: 'PROBLEM_NOT_AVAILABLE' });
    await expect(
      store.save({ ...scope, language: 'lua' }, { source: 'x', revision: 0 })
    ).rejects.toMatchObject({ code: 'PROBLEM_NOT_AVAILABLE' });
    await expect(
      store.save(scope, { source: 'é'.repeat(32769), revision: 2 })
    ).rejects.toMatchObject({ code: 'PRACTICE_DRAFT_INVALID' });
    await db`update devleague.problem set status = 'DRAFT' where id = ${problem}`;
    await expect(store.get(scope)).rejects.toMatchObject({
      code: 'PROBLEM_NOT_AVAILABLE'
    });
    await expect(
      store.save(scope, { source: 'x', revision: 2 })
    ).rejects.toMatchObject({ code: 'PROBLEM_NOT_AVAILABLE' });
    expect((await store.list(user, { limit: 100 })).items).toHaveLength(0);
    await db`update devleague.problem set status = 'PUBLISHED' where id = ${problem}`;
  });
  it('RLS protects a non-bypass role and prevents changing owner context', async () => {
    const role = `standard_rls_${randomUUID().replaceAll('-', '')}`;
    await db.unsafe(`create role ${role} nologin`);
    try {
      await db.unsafe(`grant usage on schema devleague to ${role}`);
      await db.unsafe(
        `grant select, update on devleague.practice_draft to ${role}`
      );
      await db.begin(async (sql) => {
        await sql.unsafe(`set local role ${role}`);
        expect(
          await sql`select source from devleague.practice_draft`
        ).toHaveLength(0);
        await sql`select set_config('devleague.practice_user_id', ${user}, true)`;
        const own = await sql`select user_id from devleague.practice_draft`;
        expect(own).toHaveLength(2);
        expect(own.every((entry) => entry.userId === user)).toBe(true);
      });
      await expect(
        db.begin(async (sql) => {
          await sql.unsafe(`set local role ${role}`);
          await sql`select set_config('devleague.practice_user_id', ${user}, true)`;
          await sql`update devleague.practice_draft set user_id = ${other} where user_id = ${user}`;
        })
      ).rejects.toMatchObject({ code: '42501' });
    } finally {
      await db.unsafe(`drop owned by ${role}`);
      await db.unsafe(`drop role ${role}`);
    }
  });
});
