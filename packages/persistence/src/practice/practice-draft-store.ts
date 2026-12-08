import type { TransactionSql } from 'postgres';
import type { Database } from '../postgres/database.js';
import type { LanguageKey } from '../catalog/catalog-store.js';
import { StoreRuleError } from '../postgres/store-errors.js';

export interface PracticeDraftScope {
  readonly userId: string;
  readonly problemVersionId: string;
  readonly language: LanguageKey;
}
export interface PracticeDraftRecord {
  readonly problemVersionId: string;
  readonly language: LanguageKey;
  readonly source: string;
  readonly revision: number;
  readonly updatedAt: Date;
}
export interface PracticeDraftSummary extends Omit<
  PracticeDraftRecord,
  'source'
> {
  readonly problemId: string;
}
type Transaction = TransactionSql<Record<string, never>>;

export class PracticeDraftStore {
  constructor(private readonly database: Database) {}

  private async scoped<T>(
    userId: string,
    action: (sql: Transaction) => Promise<T>
  ): Promise<T> {
    const result = await this.database.begin(async (sql) => {
      await sql`select set_config('devleague.practice_user_id', ${userId}, true)`;
      return action(sql);
    });
    return result as T;
  }

  private async available(
    sql: Transaction,
    scope: PracticeDraftScope
  ): Promise<void> {
    const [row] = await sql`
      select pv.id from devleague.problem_version pv
      join devleague.problem p on p.id = pv.problem_id
      join devleague.starter_code sc on sc.problem_version_id = pv.id
      where pv.id = ${scope.problemVersionId} and sc.language_key = ${scope.language}
        and p.status = 'PUBLISHED' and pv.practice_visible = true
      for share of pv, p, sc
    `;
    if (!row)
      throw new StoreRuleError(
        'PROBLEM_NOT_AVAILABLE',
        'Problem or language is unavailable.'
      );
  }

  async get(scope: PracticeDraftScope): Promise<PracticeDraftRecord | null> {
    return this.scoped(scope.userId, async (sql) => {
      await this.available(sql, scope);
      const [draft] = await sql<PracticeDraftRecord[]>`
        select problem_version_id, language_key as language, source, revision, updated_at
        from devleague.practice_draft
        where user_id = ${scope.userId} and problem_version_id = ${scope.problemVersionId}
          and language_key = ${scope.language}
      `;
      return draft ?? null;
    });
  }

  async save(
    scope: PracticeDraftScope,
    input: { readonly source: string; readonly revision: number }
  ): Promise<PracticeDraftRecord> {
    if (
      input.source.includes('\0') ||
      Buffer.byteLength(input.source, 'utf8') > 65536 ||
      !Number.isInteger(input.revision) ||
      input.revision < 0 ||
      input.revision >= 2147483647
    ) {
      throw new StoreRuleError(
        'PRACTICE_DRAFT_INVALID',
        'Draft input exceeds limits.'
      );
    }
    return this.scoped(scope.userId, async (sql) => {
      await this.available(sql, scope);
      // Creation and compare-and-swap are atomic, including competing first saves.
      const rows =
        input.revision === 0
          ? await sql<PracticeDraftRecord[]>`
          insert into devleague.practice_draft (user_id, problem_version_id, language_key, source, revision)
          values (${scope.userId}, ${scope.problemVersionId}, ${scope.language}, ${input.source}, 1)
          on conflict (user_id, problem_version_id, language_key) do nothing
          returning problem_version_id, language_key as language, source, revision, updated_at
        `
          : await sql<PracticeDraftRecord[]>`
          update devleague.practice_draft set source = ${input.source}, revision = revision + 1,
            updated_at = clock_timestamp()
          where user_id = ${scope.userId} and problem_version_id = ${scope.problemVersionId}
            and language_key = ${scope.language} and revision = ${input.revision}
          returning problem_version_id, language_key as language, source, revision, updated_at
        `;
      const draft = rows[0];
      if (!draft)
        throw new StoreRuleError(
          'PRACTICE_DRAFT_CONFLICT',
          'Draft revision changed.'
        );
      return draft;
    });
  }

  async list(
    userId: string,
    input: { readonly limit: number; readonly cursor?: string }
  ): Promise<{
    readonly items: readonly PracticeDraftSummary[];
    readonly nextCursor: string | null;
  }> {
    const [version, language] = input.cursor?.split('.') ?? [];
    return this.scoped(userId, async (sql) => {
      const rows = await sql<PracticeDraftSummary[]>`
        select d.problem_version_id, pv.problem_id, d.language_key as language, d.revision, d.updated_at
        from devleague.practice_draft d
        join devleague.problem_version pv on pv.id = d.problem_version_id
        join devleague.problem p on p.id = pv.problem_id
        where d.user_id = ${userId} and p.status = 'PUBLISHED' and pv.practice_visible = true
          and (${version ?? null}::uuid is null or (d.problem_version_id, d.language_key) > (${version ?? null}::uuid, ${language ?? ''}))
        order by d.problem_version_id, d.language_key
        limit ${input.limit + 1}
      `;
      const hasMore = rows.length > input.limit;
      const items = rows.slice(0, input.limit);
      const last = items.at(-1);
      return {
        items,
        nextCursor:
          hasMore && last ? `${last.problemVersionId}.${last.language}` : null
      };
    });
  }
}
