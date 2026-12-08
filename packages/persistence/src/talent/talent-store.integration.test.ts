import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createDatabase,
  closeDatabase,
  migrate,
  TalentStore,
  type Database
} from '../index.js';
const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)(
  'PI-TAL-001/PI-SEC-001 Talent disposable PostgreSQL',
  () => {
    let db: Database, store: TalentStore;
    const reviewer = { userId: randomUUID() },
      candidate = { userId: randomUUID() },
      outsider = { userId: randomUUID() };
    beforeAll(async () => {
      const u = new URL(url ?? '');
      if (
        u.hostname !== '127.0.0.1' ||
        !u.port ||
        !/_test(?:_|$)/.test(u.pathname) ||
        u.search
      )
        throw Error('Disposable loopback test database required');
      db = createDatabase(url ?? '');
      await migrate(db);
      for (const a of [reviewer, candidate, outsider])
        await db`insert into devleague.app_user(id)values(${a.userId})`;
      store = new TalentStore(db);
    });
    afterAll(async () => {
      if (db) await closeDatabase(db);
    });
    async function setup() {
      const c = await store.createCompany(reviewer, 'Empresa sintética');
      const a = await store.createAssessment(reviewer, c.companyId, {
        title: 'Avaliação',
        instructions: 'Solução em texto',
        criteria: 'Clareza'
      });
      return { companyId: c.companyId, assessmentId: a.assessmentId };
    }
    it('rejects known cross-tenant resources and uninvited candidates', async () => {
      const s = await setup();
      await expect(store.publish(outsider, s)).rejects.toMatchObject({
        code: 'TALENT_ACCESS_DENIED'
      });
      await expect(store.readCandidate(candidate, s)).rejects.toMatchObject({
        code: 'TALENT_ACCESS_DENIED'
      });
      await expect(store.reviews(outsider, s)).rejects.toMatchObject({
        code: 'TALENT_ACCESS_DENIED'
      });
      await expect(
        store.invite(reviewer, s, candidate.userId)
      ).rejects.toMatchObject({ code: 'TALENT_CONFLICT' });
    });
    it('requires scoped consent, preserves one submission and keeps feedback private until released', async () => {
      const s = await setup();
      await store.publish(reviewer, s);
      await store.invite(reviewer, s, candidate.userId);
      await expect(store.submit(candidate, s, 'source')).rejects.toMatchObject({
        code: 'TALENT_ACCESS_DENIED'
      });
      await store.setConsent(candidate, s, true);
      const results = await Promise.allSettled([
        store.submit(candidate, s, 'one'),
        store.submit(candidate, s, 'two')
      ]);
      expect(results.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
      await store.saveFeedback(reviewer, s, candidate.userId, 'Feedback');
      expect((await store.readCandidate(candidate, s)).feedback).toBeNull();
      await store.release(reviewer, s, candidate.userId);
      expect(
        (await new TalentStore(db).readCandidate(candidate, s)).feedback?.body
      ).toBe('Feedback');
      await expect(
        store.saveFeedback(reviewer, s, candidate.userId, 'changed')
      ).rejects.toMatchObject({ code: 'TALENT_CONFLICT' });
    });
    it('revocation denies new processing and hides review data while retaining protected synthetic history', async () => {
      const s = await setup();
      await store.publish(reviewer, s);
      await store.invite(reviewer, s, candidate.userId);
      await store.setConsent(candidate, s, true);
      await store.submit(candidate, s, 'source');
      await store.saveFeedback(reviewer, s, candidate.userId, 'draft');
      await store.setConsent(candidate, s, false);
      await expect(store.submit(candidate, s, 'again')).rejects.toMatchObject({
        code: 'TALENT_ACCESS_DENIED'
      });
      await expect(
        store.release(reviewer, s, candidate.userId)
      ).rejects.toMatchObject({ code: 'TALENT_ACCESS_DENIED' });
      expect(await store.reviews(reviewer, s)).toEqual([]);
      expect((await store.readCandidate(candidate, s)).submission).toBeNull();
    });
    it('workspace derives company memberships and invitations from stored identity', async () => {
      const s = await setup();
      await store.publish(reviewer, s);
      await store.invite(reviewer, s, candidate.userId);
      expect((await store.workspace(candidate)).companies).toEqual([]);
      expect(
        (await store.workspace(candidate)).invitations.some(
          (x) => x.assessmentId === s.assessmentId
        )
      ).toBe(true);
      expect((await store.workspace(outsider)).invitations).toEqual([]);
      expect((await store.workspace(outsider)).companies).toEqual([]);
    });
  }
);
