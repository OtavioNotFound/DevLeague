create table devleague.education_organization (
  id uuid primary key,
  name text not null check (btrim(name) <> '' and char_length(name) <= 160)
);

create table devleague.education_membership (
  organization_id uuid not null references devleague.education_organization(id) on delete cascade,
  user_id uuid not null references devleague.app_user(id),
  role text not null check (role in ('TEACHER', 'STUDENT')),
  primary key (organization_id, user_id),
  unique (organization_id, user_id, role)
);

create index education_membership_user_idx on devleague.education_membership(user_id);

create table devleague.education_classroom (
  organization_id uuid not null references devleague.education_organization(id),
  id uuid not null,
  teacher_id uuid not null,
  teacher_role text generated always as ('TEACHER'::text) stored,
  name text not null check (btrim(name) <> '' and char_length(name) <= 160),
  primary key (organization_id, id),
  foreign key (organization_id, teacher_id, teacher_role)
    references devleague.education_membership(organization_id, user_id, role)
);

create index education_classroom_teacher_idx
  on devleague.education_classroom(organization_id, teacher_id);

create table devleague.education_enrollment (
  organization_id uuid not null,
  classroom_id uuid not null,
  student_id uuid not null,
  student_role text generated always as ('STUDENT'::text) stored,
  primary key (organization_id, classroom_id, student_id),
  foreign key (organization_id, classroom_id)
    references devleague.education_classroom(organization_id, id) on delete cascade,
  foreign key (organization_id, student_id, student_role)
    references devleague.education_membership(organization_id, user_id, role)
);

create index education_enrollment_student_idx
  on devleague.education_enrollment(organization_id, student_id);

create table devleague.education_assignment (
  organization_id uuid not null,
  classroom_id uuid not null,
  id uuid not null,
  primary key (organization_id, classroom_id, id),
  foreign key (organization_id, classroom_id)
    references devleague.education_classroom(organization_id, id) on delete cascade
);

create table devleague.education_assignment_version (
  organization_id uuid not null,
  classroom_id uuid not null,
  assignment_id uuid not null,
  version integer not null check (version > 0),
  title text not null check (btrim(title) <> '' and char_length(title) <= 160),
  instructions text not null check (btrim(instructions) <> '' and char_length(instructions) <= 10000),
  published_at timestamptz,
  is_published boolean generated always as (published_at is not null) stored,
  primary key (organization_id, classroom_id, assignment_id, version),
  unique (organization_id, classroom_id, assignment_id, version, is_published),
  foreign key (organization_id, classroom_id, assignment_id)
    references devleague.education_assignment(organization_id, classroom_id, id) on delete cascade
);

create unique index education_assignment_one_draft_idx
  on devleague.education_assignment_version(organization_id, classroom_id, assignment_id)
  where published_at is null;

create function devleague.education_guard_published_version() returns trigger
language plpgsql as $$
begin
  if old.published_at is not null then
    raise exception 'Published education assignment versions are immutable' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger education_guard_published_version
  before update on devleague.education_assignment_version
  for each row execute function devleague.education_guard_published_version();

create table devleague.education_submission (
  organization_id uuid not null,
  classroom_id uuid not null,
  assignment_id uuid not null,
  student_id uuid not null,
  assignment_version integer not null,
  requires_published boolean generated always as (true) stored,
  body text not null check (btrim(body) <> '' and char_length(body) <= 20000),
  submitted_at timestamptz not null default clock_timestamp(),
  primary key (organization_id, classroom_id, assignment_id, student_id),
  foreign key (organization_id, classroom_id, student_id)
    references devleague.education_enrollment(organization_id, classroom_id, student_id),
  foreign key (organization_id, classroom_id, assignment_id, assignment_version, requires_published)
    references devleague.education_assignment_version(
      organization_id, classroom_id, assignment_id, version, is_published
    ) on delete cascade
);

create index education_submission_enrollment_idx
  on devleague.education_submission(organization_id, classroom_id, student_id);

create index education_submission_version_idx
  on devleague.education_submission(organization_id, classroom_id, assignment_id, assignment_version);

create table devleague.education_feedback (
  organization_id uuid not null,
  classroom_id uuid not null,
  assignment_id uuid not null,
  student_id uuid not null,
  body text not null check (btrim(body) <> '' and char_length(body) <= 10000),
  released_at timestamptz,
  primary key (organization_id, classroom_id, assignment_id, student_id),
  foreign key (organization_id, classroom_id, assignment_id, student_id)
    references devleague.education_submission(
      organization_id, classroom_id, assignment_id, student_id
    ) on delete cascade
);

revoke all on devleague.education_organization, devleague.education_membership,
  devleague.education_classroom, devleague.education_enrollment, devleague.education_assignment,
  devleague.education_assignment_version, devleague.education_submission, devleague.education_feedback
  from public;
