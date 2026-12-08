import {
  assignmentConfig,
  projectDelivery,
  assess,
  invalid,
  type AssignmentConfig
} from './assignment-config.js';
import { randomUUID } from 'node:crypto';
import type { TransactionSql } from 'postgres';
import type { Database } from '../postgres/database.js';
import { StoreRuleError } from '../postgres/store-errors.js';

type Transaction = TransactionSql<Record<string, never>>;
type EducationRole = 'TEACHER' | 'STUDENT';

/** Supplied by trusted server code after resolving a verified session to app_user.id. */
export interface EducationActor {
  readonly userId: string;
}

export interface EducationClassroomScope {
  readonly organizationId: string;
  readonly classroomId: string;
}

export interface EducationAssignmentScope extends EducationClassroomScope {
  readonly assignmentId: string;
}

export interface EducationAssignmentText {
  readonly configuration?: AssignmentConfig | undefined;
  readonly title: string;
  readonly instructions: string;
}

export interface EducationAssignmentVersion extends EducationAssignmentText {
  readonly assignmentId: string;
  readonly version: number;
  readonly publishedAt: Date | null;
}

export interface EducationSubmission {
  readonly studentId: string;
  readonly assignmentVersion: number;
  readonly body: string;
  readonly submittedAt: Date;
}

export interface EducationFeedback {
  readonly body: string;
  readonly releasedAt: Date | null;
  readonly assessment?: unknown;
}

interface SubmissionReview extends EducationSubmission {
  readonly configuration?: AssignmentConfig | undefined;
  readonly feedbackBody: string | null;
  readonly releasedAt: Date | null;
  readonly assessment?: unknown;
}

interface StudentProgress {
  readonly assignmentId: string;
  readonly title: string;
  readonly publishedVersion: number;
  readonly publishedAt: Date;
  readonly submittedVersion: number | null;
  readonly submittedAt: Date | null;
  readonly feedbackReleasedAt: Date | null;
}

export class EducationStore {
  constructor(private readonly database: Database) {}

  async readWorkspace(actor: EducationActor) {
    return this.database.begin(async (sql) => {
      const rows = await sql<
        {
          organizationId: string;
          organizationName: string;
          role: 'TEACHER' | 'STUDENT';
          classroomId: string | null;
          classroomName: string | null;
        }[]
      >`
        select m.organization_id, o.name as organization_name, m.role,
          c.id as classroom_id, c.name as classroom_name
        from devleague.education_membership m
        join devleague.app_user u on u.id = m.user_id and u.status = 'ACTIVE' and u.deleted_at is null
        join devleague.education_organization o on o.id = m.organization_id
        left join devleague.education_classroom c on c.organization_id = m.organization_id
          and ((m.role = 'TEACHER' and c.teacher_id = m.user_id) or
            (m.role = 'STUDENT' and exists (select 1 from devleague.education_enrollment e
              where e.organization_id = c.organization_id and e.classroom_id = c.id and e.student_id = m.user_id)))
        where m.user_id = ${actor.userId}
        order by m.organization_id, c.name, c.id
      `;
      const memberships = new Map<
        string,
        {
          organizationId: string;
          name: string;
          role: 'TEACHER' | 'STUDENT';
          classrooms: { classroomId: string; name: string }[];
        }
      >();
      for (const row of rows) {
        let membership = memberships.get(row.organizationId);
        if (!membership) {
          membership = {
            organizationId: row.organizationId,
            name: row.organizationName,
            role: row.role,
            classrooms: []
          };
          memberships.set(row.organizationId, membership);
        }
        if (row.classroomId && row.classroomName)
          membership.classrooms.push({
            classroomId: row.classroomId,
            name: row.classroomName
          });
      }
      return { memberships: [...memberships.values()] };
    });
  }

  async createClassroom(
    actor: EducationActor,
    organizationId: string,
    name: string
  ) {
    return this.database.begin(async (sql) => {
      await requireMembership(sql, actor.userId, organizationId, 'TEACHER');
      checkText(name, 160);
      const classroomId = randomUUID();
      await sql`
        insert into devleague.education_classroom (organization_id, id, teacher_id, name)
        values (${organizationId}, ${classroomId}, ${actor.userId}, ${name})
      `;
      return { organizationId, classroomId, name };
    });
  }

  async enrollStudent(
    actor: EducationActor,
    scope: EducationClassroomScope,
    studentId: string
  ) {
    await this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, scope);
      await requireMembership(sql, studentId, scope.organizationId, 'STUDENT');
      await sql`
        insert into devleague.education_enrollment (organization_id, classroom_id, student_id)
        values (${scope.organizationId}, ${scope.classroomId}, ${studentId})
        on conflict (organization_id, classroom_id, student_id) do nothing
      `;
    });
  }

  async readOwnedClassroom(
    actor: EducationActor,
    scope: EducationClassroomScope
  ) {
    return this.database.begin(async (sql) => {
      const { name } = await requireOwnedClassroom(sql, actor, scope);
      const enrollments = await sql<{ studentId: string }[]>`
        select student_id from devleague.education_enrollment
        where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
        order by student_id
      `;
      const assignments = await sql<EducationAssignmentVersion[]>`
        select distinct on (assignment_id) assignment_id, version, title, instructions, configuration, published_at
        from devleague.education_assignment_version
        where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
        order by assignment_id, version desc
      `;
      const projectProgress =
        await sql`select d.student_id,d.assignment_id,d.version,d.milestones,d.updated_at from devleague.education_student_draft d join devleague.education_assignment_version v on v.organization_id=d.organization_id and v.classroom_id=d.classroom_id and v.assignment_id=d.assignment_id and v.version=d.version where d.organization_id=${scope.organizationId} and d.classroom_id=${scope.classroomId} and v.configuration->>'type'='software_project'`;
      return {
        organizationId: scope.organizationId,
        classroomId: scope.classroomId,
        name,
        enrollments,
        assignments,
        projectProgress
      };
    });
  }

  async createAssignment(
    actor: EducationActor,
    classroom: EducationClassroomScope,
    content: EducationAssignmentText
  ): Promise<EducationAssignmentVersion> {
    return this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, classroom);
      const scope = { ...classroom, assignmentId: randomUUID() };
      await sql`
        insert into devleague.education_assignment (organization_id, classroom_id, id)
        values (${scope.organizationId}, ${scope.classroomId}, ${scope.assignmentId})
      `;
      return writeDraft(sql, scope, 1, content);
    });
  }

  async saveDraft(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    version: number,
    content: EducationAssignmentText
  ): Promise<EducationAssignmentVersion> {
    return this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, scope);
      await requireAssignment(sql, scope, 'UPDATE');
      const latest = (await findVersion(sql, scope))[0];
      if (!latest) throw new Error('Education assignment has no version.');
      const draftVersion = latest.publishedAt
        ? latest.version + 1
        : latest.version;
      if (version !== draftVersion)
        conflict('The requested assignment version is no longer editable.');
      return writeDraft(sql, scope, draftVersion, {
        ...content,
        configuration: content.configuration ?? latest.configuration
      });
    });
  }

  async publishAssignment(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    version: number
  ): Promise<EducationAssignmentVersion> {
    return this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, scope);
      await requireAssignment(sql, scope, 'UPDATE');
      const [current] = await findVersion(sql, scope, version);
      if (!current) denyAccess();
      if (current.publishedAt) return current;
      const config = assignmentConfig(current.configuration);
      if (
        config.type === 'software_project' &&
        (!config.requirements.trim() ||
          !config.deliverables.trim() ||
          !config.rubric.length)
      )
        invalid();

      const [published] = await sql<EducationAssignmentVersion[]>`
        update devleague.education_assignment_version
        set published_at = clock_timestamp()
        where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
          and assignment_id = ${scope.assignmentId} and version = ${version} and published_at is null
        returning assignment_id, version, title, instructions, configuration, published_at
      `;
      if (!published)
        conflict('The assignment version could not be published.');
      return published;
    });
  }

  async listPublishedAssignments(
    actor: EducationActor,
    scope: EducationClassroomScope
  ): Promise<readonly EducationAssignmentVersion[]> {
    return this.database.begin(async (sql) => {
      await requireEnrollment(sql, actor, scope);
      return sql<EducationAssignmentVersion[]>`
        select distinct on (assignment_id) assignment_id, version, title, instructions, configuration, published_at
        from devleague.education_assignment_version
        where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
          and published_at is not null
        order by assignment_id, version desc
      `;
    });
  }

  async readStudentProgress(
    actor: EducationActor,
    scope: EducationClassroomScope
  ) {
    return this.database.begin(async (sql) => {
      await requireEnrollment(sql, actor, scope);
      return sql<StudentProgress[]>`
        select distinct on (v.assignment_id)
          v.assignment_id, v.title, v.configuration, v.version as published_version, v.published_at,
          s.assignment_version as submitted_version, s.submitted_at,
          f.released_at as feedback_released_at
        from devleague.education_assignment_version v
        left join devleague.education_submission s
          on s.organization_id = v.organization_id and s.classroom_id = v.classroom_id
          and s.assignment_id = v.assignment_id and s.student_id = ${actor.userId}
        left join devleague.education_feedback f
          on f.organization_id = s.organization_id and f.classroom_id = s.classroom_id
          and f.assignment_id = s.assignment_id and f.student_id = s.student_id
          and f.released_at is not null
        where v.organization_id = ${scope.organizationId} and v.classroom_id = ${scope.classroomId}
          and v.published_at is not null
        order by v.assignment_id, v.version desc
      `;
    });
  }

  async readStudentAssignment(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    version?: number
  ) {
    return this.database.begin(async (sql) => {
      await requireEnrollment(sql, actor, scope);
      const [assignment] = await findVersion(sql, scope, version, true);
      if (!assignment) denyAccess();

      const [review] = await sql<SubmissionReview[]>`
        select s.student_id, s.assignment_version, s.body, s.submitted_at,
          f.body as feedback_body, f.released_at, f.assessment,
          (select v.configuration from devleague.education_assignment_version v where v.organization_id=s.organization_id and v.classroom_id=s.classroom_id and v.assignment_id=s.assignment_id and v.version=s.assignment_version) as configuration
        from devleague.education_submission s
        left join devleague.education_feedback f
          on f.organization_id = s.organization_id and f.classroom_id = s.classroom_id
          and f.assignment_id = s.assignment_id and f.student_id = s.student_id
          and f.released_at is not null
        where s.organization_id = ${scope.organizationId} and s.classroom_id = ${scope.classroomId}
          and s.assignment_id = ${scope.assignmentId} and s.student_id = ${actor.userId}
      `;
      const [draft] =
        await sql`select body, milestones, updated_at from devleague.education_student_draft
        where organization_id=${scope.organizationId} and classroom_id=${scope.classroomId} and assignment_id=${scope.assignmentId} and version=${assignment.version} and student_id=${actor.userId}`;
      return {
        assignment,
        draft: draft ?? null,
        ...(review ? toReview(review) : { submission: null, feedback: null })
      };
    });
  }

  async submit(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    version: number,
    body: string
  ): Promise<EducationSubmission> {
    return this.database.begin(async (sql) => {
      await requireEnrollment(sql, actor, scope);
      await requireAssignment(sql, scope, 'SHARE');
      const [assignment] = await findVersion(sql, scope, undefined, true);
      if (!assignment) denyAccess();
      if (assignment.version !== version)
        conflict('The published assignment version has changed.');
      checkText(body, 20000);
      const config = assignmentConfig(assignment.configuration);
      if (config.deadline && Date.now() > Date.parse(config.deadline))
        conflict('Assignment deadline passed.');
      if (config.type === 'software_project') projectDelivery(body);

      const [submission] = await sql<EducationSubmission[]>`
        insert into devleague.education_submission (
          organization_id, classroom_id, assignment_id, student_id, assignment_version, body
        )
        values (${scope.organizationId}, ${scope.classroomId}, ${scope.assignmentId}, ${actor.userId}, ${version}, ${body})
        on conflict (organization_id, classroom_id, assignment_id, student_id) do nothing
        returning student_id, assignment_version, body, submitted_at
      `;
      if (!submission)
        conflict('A submission already exists for this assignment.');
      return submission;
    });
  }

  async listSubmissions(
    actor: EducationActor,
    scope: EducationAssignmentScope
  ) {
    return this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, scope);
      await requireAssignment(sql, scope, 'SHARE');
      const rows = await sql<SubmissionReview[]>`
        select s.student_id, s.assignment_version, s.body, s.submitted_at,
          f.body as feedback_body, f.released_at, f.assessment,
          (select v.configuration from devleague.education_assignment_version v where v.organization_id=s.organization_id and v.classroom_id=s.classroom_id and v.assignment_id=s.assignment_id and v.version=s.assignment_version) as configuration
        from devleague.education_submission s
        left join devleague.education_feedback f using (organization_id, classroom_id, assignment_id, student_id)
        where s.organization_id = ${scope.organizationId} and s.classroom_id = ${scope.classroomId}
          and s.assignment_id = ${scope.assignmentId}
        order by s.student_id
      `;
      return rows.map(toReview);
    });
  }

  async saveStudentDraft(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    version: number,
    body: string,
    milestones: unknown
  ) {
    return this.database.begin(async (sql) => {
      await requireEnrollment(sql, actor, scope);
      const [assignment] = await findVersion(sql, scope, version, true);
      if (!assignment) denyAccess();
      const config = assignmentConfig(assignment.configuration);
      if (
        typeof body !== 'string' ||
        body.length > 20000 ||
        body.includes('\0')
      )
        invalid();
      if (
        !Array.isArray(milestones) ||
        milestones.length !== config.milestones.length
      )
        invalid();
      const progress = milestones.map((m: unknown) => {
        if (!m || typeof m !== 'object') invalid();
        const x = m as Record<string, unknown>;
        if (
          Object.keys(x).some((k) => !['completed', 'reference'].includes(k)) ||
          typeof x.completed !== 'boolean' ||
          typeof x.reference !== 'string' ||
          x.reference.length > 500
        )
          invalid();
        return { completed: x.completed, reference: x.reference };
      });
      const [draft] =
        await sql`insert into devleague.education_student_draft(organization_id,classroom_id,assignment_id,version,student_id,body,milestones)
        values(${scope.organizationId},${scope.classroomId},${scope.assignmentId},${version},${actor.userId},${body},${sql.json(progress)})
        on conflict(organization_id,classroom_id,assignment_id,version,student_id) do update set body=excluded.body,milestones=excluded.milestones,updated_at=clock_timestamp() returning body,milestones,updated_at`;
      return draft;
    });
  }

  async saveFeedback(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    studentId: string,
    body: string,
    scores?: unknown
  ): Promise<EducationFeedback> {
    return this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, scope);
      checkText(body, 10000);
      const [submitted] = await sql<
        { assignmentVersion: number }[]
      >`select assignment_version from devleague.education_submission where organization_id=${scope.organizationId} and classroom_id=${scope.classroomId} and assignment_id=${scope.assignmentId} and student_id=${studentId}`;
      if (!submitted) denyAccess();
      const [version] = await findVersion(
        sql,
        scope,
        submitted.assignmentVersion
      );
      if (!version) denyAccess();
      const config = assignmentConfig(version.configuration);
      const assessment = config.rubric.length ? assess(config, scores) : null;
      if (
        !config.rubric.length &&
        scores !== undefined &&
        (!Array.isArray(scores) || scores.length)
      )
        invalid();
      const [feedback] = await sql<EducationFeedback[]>`
        insert into devleague.education_feedback as f (organization_id, classroom_id, assignment_id, student_id, body, assessment)
        select organization_id, classroom_id, assignment_id, student_id, ${body}, ${sql.json(assessment)}
        from devleague.education_submission
        where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
          and assignment_id = ${scope.assignmentId} and student_id = ${studentId}
        on conflict (organization_id, classroom_id, assignment_id, student_id)
          do update set body = excluded.body, assessment=excluded.assessment where f.released_at is null
        returning body, released_at, assessment
      `;
      if (!feedback)
        conflict('A draft requires a submission with no released feedback.');
      return feedback;
    });
  }

  async releaseFeedback(
    actor: EducationActor,
    scope: EducationAssignmentScope,
    studentId: string
  ): Promise<EducationFeedback> {
    return this.database.begin(async (sql) => {
      await requireOwnedClassroom(sql, actor, scope);
      const [feedback] = await sql<EducationFeedback[]>`
        update devleague.education_feedback set released_at = coalesce(released_at, clock_timestamp())
        where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
          and assignment_id = ${scope.assignmentId} and student_id = ${studentId}
        returning body, released_at, assessment
      `;
      if (!feedback) conflict('Feedback must be drafted before release.');
      return feedback;
    });
  }
}

async function requireMembership(
  sql: Transaction,
  userId: string,
  organizationId: string,
  role: EducationRole
) {
  const [member] = await sql`
    select 1 from devleague.education_membership m
    join devleague.app_user u on u.id = m.user_id
    where m.organization_id = ${organizationId} and m.user_id = ${userId} and m.role = ${role}
      and u.status = 'ACTIVE' and u.deleted_at is null
    for share of m, u
  `;
  if (!member) denyAccess();
}

async function requireOwnedClassroom(
  sql: Transaction,
  actor: EducationActor,
  scope: EducationClassroomScope
) {
  await requireMembership(sql, actor.userId, scope.organizationId, 'TEACHER');
  const [classroom] = await sql<{ name: string }[]>`
    select name from devleague.education_classroom
    where organization_id = ${scope.organizationId} and id = ${scope.classroomId}
      and teacher_id = ${actor.userId}
    for share
  `;
  if (!classroom) denyAccess();
  return classroom;
}

async function requireEnrollment(
  sql: Transaction,
  actor: EducationActor,
  scope: EducationClassroomScope
) {
  await requireMembership(sql, actor.userId, scope.organizationId, 'STUDENT');
  const [enrollment] = await sql`
    select 1 from devleague.education_enrollment
    where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
      and student_id = ${actor.userId}
    for share
  `;
  if (!enrollment) denyAccess();
}

async function requireAssignment(
  sql: Transaction,
  scope: EducationAssignmentScope,
  lock: 'SHARE' | 'UPDATE'
) {
  const [assignment] = await sql`
    select 1 from devleague.education_assignment
    where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
      and id = ${scope.assignmentId}
    ${lock === 'UPDATE' ? sql`for update` : sql`for share`}
  `;
  if (!assignment) denyAccess();
}

function findVersion(
  sql: Transaction,
  scope: EducationAssignmentScope,
  version?: number,
  publishedOnly = false
) {
  return sql<EducationAssignmentVersion[]>`
    select assignment_id, version, title, instructions, configuration, published_at
    from devleague.education_assignment_version
    where organization_id = ${scope.organizationId} and classroom_id = ${scope.classroomId}
      and assignment_id = ${scope.assignmentId}
      ${version === undefined ? sql`` : sql`and version = ${version}`}
      ${publishedOnly ? sql`and published_at is not null` : sql``}
    order by version desc limit 1
  `;
}

async function writeDraft(
  sql: Transaction,
  scope: EducationAssignmentScope,
  version: number,
  content: EducationAssignmentText
): Promise<EducationAssignmentVersion> {
  checkText(content.title, 160);
  checkText(content.instructions, 10000);
  const [draft] = await sql<EducationAssignmentVersion[]>`
    insert into devleague.education_assignment_version as v (
      organization_id, classroom_id, assignment_id, version, title, instructions, configuration
    )
    values (
      ${scope.organizationId}, ${scope.classroomId}, ${scope.assignmentId}, ${version}, ${content.title}, ${content.instructions}, ${sql.json(assignmentConfig(content.configuration) as never)}
    )
    on conflict (organization_id, classroom_id, assignment_id, version)
      do update set title = excluded.title, instructions = excluded.instructions, configuration = excluded.configuration where v.published_at is null
    returning assignment_id, version, title, instructions, configuration, published_at
  `;
  if (!draft)
    conflict('The requested assignment version is no longer editable.');
  return draft;
}

function toReview({
  feedbackBody,
  releasedAt,
  assessment,
  configuration,
  ...submission
}: SubmissionReview) {
  return {
    submission,
    ...(configuration ? { configuration } : {}),
    feedback:
      feedbackBody === null
        ? null
        : { body: feedbackBody, releasedAt, assessment }
  };
}

function checkText(text: string, limit: number): void {
  if (!text.trim() || text.includes('\0') || Array.from(text).length > limit) {
    throw new StoreRuleError(
      'EDUCATION_INVALID_TEXT',
      'Education text is empty, too long or contains a null character.'
    );
  }
}

function denyAccess(): never {
  throw new StoreRuleError(
    'EDUCATION_ACCESS_DENIED',
    'The education resource is unavailable to this actor.'
  );
}

function conflict(message: string): never {
  throw new StoreRuleError('EDUCATION_CONFLICT', message);
}
