-- Additive: existing records become coding exercises without changing published versions.
alter table devleague.education_assignment_version add column configuration jsonb not null default '{"type":"coding_exercise","description":"","deadline":null,"language":"plaintext","starterCode":"","examples":"","expectedBehavior":"","requirements":"","technologies":"","deliverables":"","milestones":[],"rubric":[]}'::jsonb;
alter table devleague.education_assignment_version add constraint education_configuration_type check (jsonb_typeof(configuration) = 'object' and configuration->>'type' in ('coding_exercise','software_project'));
alter table devleague.education_feedback add column assessment jsonb;
create table devleague.education_student_draft (
  organization_id uuid not null,
  classroom_id uuid not null,
  assignment_id uuid not null,
  version integer not null,
  student_id uuid not null,
  body text not null check (char_length(body)<=20000),
  milestones jsonb not null default '[]'::jsonb check (jsonb_typeof(milestones)='array'),
  updated_at timestamptz not null default clock_timestamp(),
  primary key (organization_id,classroom_id,assignment_id,version,student_id),
  foreign key (organization_id,classroom_id,assignment_id,version) references devleague.education_assignment_version(organization_id,classroom_id,assignment_id,version) on delete cascade,
  foreign key (organization_id,classroom_id,student_id) references devleague.education_enrollment(organization_id,classroom_id,student_id) on delete cascade
);
create index education_student_draft_enrollment_idx on devleague.education_student_draft(organization_id,classroom_id,student_id);
revoke all on devleague.education_student_draft from public;
