import { randomUUID } from 'node:crypto';
import type { TransactionSql } from 'postgres';
import type { Database } from '../postgres/database.js';
import { StoreRuleError } from '../postgres/store-errors.js';
type Sql = TransactionSql<Record<string, never>>;
export interface TalentActor {
  readonly userId: string;
}
export interface TalentScope {
  readonly companyId: string;
  readonly assessmentId: string;
}
interface Assessment {
  companyId: string;
  assessmentId: string;
  title: string;
  instructions: string;
  criteria: string;
  publishedAt: Date | null;
}
interface Submission {
  candidateId: string;
  body: string;
  submittedAt: Date;
}
interface Feedback {
  body: string;
  releasedAt: Date | null;
}
function deny(): never {
  throw new StoreRuleError(
    'TALENT_ACCESS_DENIED',
    'Talent resource unavailable.'
  );
}
function conflict(): never {
  throw new StoreRuleError(
    'TALENT_CONFLICT',
    'Talent transition conflicts with current state.'
  );
}
function text(value: string, max: number) {
  if (!value.trim() || value.includes('\0') || Array.from(value).length > max)
    throw new StoreRuleError('TALENT_INVALID_TEXT', 'Talent text is invalid.');
}
async function active(sql: Sql, userId: string) {
  const [user] =
    await sql`select id from devleague.app_user where id=${userId} and status='ACTIVE' and deleted_at is null for share`;
  if (!user) deny();
}
async function reviewer(sql: Sql, actor: TalentActor, companyId: string) {
  await active(sql, actor.userId);
  const [member] =
    await sql`select user_id from devleague.talent_reviewer where company_id=${companyId} and user_id=${actor.userId} for share`;
  if (!member) deny();
}
async function assessment(
  sql: Sql,
  scope: TalentScope,
  update = false
): Promise<Assessment> {
  const [row] = await sql<
    Assessment[]
  >`select company_id,id as assessment_id,title,instructions,criteria,published_at from devleague.talent_assessment where company_id=${scope.companyId} and id=${scope.assessmentId} ${update ? sql`for update` : sql`for share`}`;
  if (!row) deny();
  return row;
}
async function invitation(sql: Sql, scope: TalentScope, candidateId: string) {
  await active(sql, candidateId);
  const a = await assessment(sql, scope);
  if (!a.publishedAt) deny();
  const [row] =
    await sql`select candidate_id from devleague.talent_invitation where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${candidateId} for share`;
  if (!row) deny();
  return a;
}
async function consent(sql: Sql, scope: TalentScope, candidateId: string) {
  const [row] =
    await sql`select allowed from devleague.talent_consent where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${candidateId} and allowed=true for share`;
  if (!row) deny();
}
export class TalentStore {
  constructor(private readonly database: Database) {}
  async createCompany(actor: TalentActor, name: string) {
    return this.database.begin(async (sql) => {
      await active(sql, actor.userId);
      text(name, 160);
      const companyId = randomUUID();
      await sql`insert into devleague.talent_company(id,name)values(${companyId},${name})`;
      await sql`insert into devleague.talent_reviewer(company_id,user_id)values(${companyId},${actor.userId})`;
      return { companyId, name };
    });
  }
  async workspace(actor: TalentActor) {
    return this.database.begin(async (sql) => {
      await active(sql, actor.userId);
      const companies = await sql<
        { companyId: string; name: string }[]
      >`select c.id as company_id,c.name from devleague.talent_company c join devleague.talent_reviewer r on r.company_id=c.id where r.user_id=${actor.userId} order by c.name,c.id`;
      const assessments = await sql<
        Assessment[]
      >`select a.company_id,a.id as assessment_id,a.title,a.instructions,a.criteria,a.published_at from devleague.talent_assessment a join devleague.talent_reviewer r on r.company_id=a.company_id where r.user_id=${actor.userId} order by a.id`;
      const invitations = await sql<
        (Assessment & { companyName: string; allowed: boolean })[]
      >`select a.company_id,a.id as assessment_id,a.title,a.instructions,a.criteria,a.published_at,c.name as company_name,coalesce(s.allowed,false) as allowed from devleague.talent_invitation i join devleague.talent_assessment a on a.company_id=i.company_id and a.id=i.assessment_id and a.published_at is not null join devleague.talent_company c on c.id=a.company_id left join devleague.talent_consent s on s.company_id=i.company_id and s.assessment_id=i.assessment_id and s.candidate_id=i.candidate_id where i.candidate_id=${actor.userId} order by a.id`;
      return { companies, assessments, invitations };
    });
  }
  async createAssessment(
    actor: TalentActor,
    companyId: string,
    input: { title: string; instructions: string; criteria: string }
  ) {
    return this.database.begin(async (sql) => {
      await reviewer(sql, actor, companyId);
      text(input.title, 160);
      text(input.instructions, 10000);
      text(input.criteria, 3000);
      const assessmentId = randomUUID();
      await sql`insert into devleague.talent_assessment(company_id,id,title,instructions,criteria)values(${companyId},${assessmentId},${input.title},${input.instructions},${input.criteria})`;
      return { companyId, assessmentId, ...input, publishedAt: null };
    });
  }
  async publish(actor: TalentActor, scope: TalentScope) {
    return this.database.begin(async (sql) => {
      await reviewer(sql, actor, scope.companyId);
      await assessment(sql, scope, true);
      const [row] = await sql<
        Assessment[]
      >`update devleague.talent_assessment set published_at=coalesce(published_at,clock_timestamp()) where company_id=${scope.companyId} and id=${scope.assessmentId} returning company_id,id as assessment_id,title,instructions,criteria,published_at`;
      return row;
    });
  }
  async invite(actor: TalentActor, scope: TalentScope, candidateId: string) {
    await this.database.begin(async (sql) => {
      await reviewer(sql, actor, scope.companyId);
      const a = await assessment(sql, scope);
      if (!a.publishedAt) conflict();
      await active(sql, candidateId);
      await sql`insert into devleague.talent_invitation(company_id,assessment_id,candidate_id)values(${scope.companyId},${scope.assessmentId},${candidateId}) on conflict do nothing`;
    });
  }
  async setConsent(actor: TalentActor, scope: TalentScope, allowed: boolean) {
    return this.database.begin(async (sql) => {
      await invitation(sql, scope, actor.userId);
      const [row] = await sql<
        { allowed: boolean; updatedAt: Date }[]
      >`insert into devleague.talent_consent as c(company_id,assessment_id,candidate_id,allowed)values(${scope.companyId},${scope.assessmentId},${actor.userId},${allowed}) on conflict(company_id,assessment_id,candidate_id)do update set allowed=excluded.allowed,updated_at=case when c.allowed=excluded.allowed then c.updated_at else clock_timestamp() end returning allowed,updated_at`;
      return row;
    });
  }
  async readCandidate(actor: TalentActor, scope: TalentScope) {
    return this.database.begin(async (sql) => {
      const a = await invitation(sql, scope, actor.userId);
      const [c] = await sql<
        { allowed: boolean }[]
      >`select allowed from devleague.talent_consent where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${actor.userId} for share`;
      if (!c?.allowed)
        return {
          assessment: a,
          allowed: false,
          submission: null,
          feedback: null
        };
      const [s] = await sql<
        Submission[]
      >`select candidate_id,body,submitted_at from devleague.talent_submission where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${actor.userId}`;
      const [f] = await sql<
        Feedback[]
      >`select body,released_at from devleague.talent_feedback where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${actor.userId} and released_at is not null`;
      return {
        assessment: a,
        allowed: true,
        submission: s ?? null,
        feedback: f ?? null
      };
    });
  }
  async submit(actor: TalentActor, scope: TalentScope, body: string) {
    return this.database.begin(async (sql) => {
      await invitation(sql, scope, actor.userId);
      await consent(sql, scope, actor.userId);
      text(body, 20000);
      const [row] = await sql<
        Submission[]
      >`insert into devleague.talent_submission(company_id,assessment_id,candidate_id,body)values(${scope.companyId},${scope.assessmentId},${actor.userId},${body}) on conflict do nothing returning candidate_id,body,submitted_at`;
      if (!row) conflict();
      return row;
    });
  }
  async reviews(actor: TalentActor, scope: TalentScope) {
    return this.database.begin(async (sql) => {
      await reviewer(sql, actor, scope.companyId);
      await assessment(sql, scope);
      return sql<
        (Submission & {
          feedbackBody: string | null;
          releasedAt: Date | null;
        })[]
      >`select s.candidate_id,s.body,s.submitted_at,f.body as feedback_body,f.released_at from devleague.talent_submission s join devleague.talent_consent c using(company_id,assessment_id,candidate_id) join devleague.app_user u on u.id=s.candidate_id and u.status='ACTIVE' and u.deleted_at is null left join devleague.talent_feedback f using(company_id,assessment_id,candidate_id) where s.company_id=${scope.companyId} and s.assessment_id=${scope.assessmentId} and c.allowed=true order by s.candidate_id`;
    });
  }
  async saveFeedback(
    actor: TalentActor,
    scope: TalentScope,
    candidateId: string,
    body: string
  ) {
    return this.database.begin(async (sql) => {
      await reviewer(sql, actor, scope.companyId);
      await invitation(sql, scope, candidateId);
      await consent(sql, scope, candidateId);
      text(body, 10000);
      const [row] = await sql<
        Feedback[]
      >`insert into devleague.talent_feedback as f(company_id,assessment_id,candidate_id,body) select company_id,assessment_id,candidate_id,${body} from devleague.talent_submission where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${candidateId} on conflict(company_id,assessment_id,candidate_id)do update set body=excluded.body where f.released_at is null returning body,released_at`;
      if (!row) conflict();
      return row;
    });
  }
  async release(actor: TalentActor, scope: TalentScope, candidateId: string) {
    return this.database.begin(async (sql) => {
      await reviewer(sql, actor, scope.companyId);
      await invitation(sql, scope, candidateId);
      await consent(sql, scope, candidateId);
      const [row] = await sql<
        Feedback[]
      >`update devleague.talent_feedback set released_at=coalesce(released_at,clock_timestamp()) where company_id=${scope.companyId} and assessment_id=${scope.assessmentId} and candidate_id=${candidateId} returning body,released_at`;
      if (!row) conflict();
      return row;
    });
  }
}
