-- Synthetic adult local pilot; Talent is independent from Education and Rating.
create table devleague.talent_company (
 id uuid primary key,
 name text not null check(btrim(name) <> '' and char_length(name) <= 160)
);
create table devleague.talent_reviewer (
 company_id uuid not null references devleague.talent_company(id),
 user_id uuid not null references devleague.app_user(id),
 primary key(company_id,user_id)
);
create index talent_reviewer_user_idx on devleague.talent_reviewer(user_id);
create table devleague.talent_assessment (
 company_id uuid not null references devleague.talent_company(id),
 id uuid not null,
 title text not null check(btrim(title) <> '' and char_length(title) <= 160),
 instructions text not null check(btrim(instructions) <> '' and char_length(instructions) <= 10000),
 criteria text not null check(btrim(criteria) <> '' and char_length(criteria) <= 3000),
 published_at timestamptz,
 primary key(company_id,id)
);
create table devleague.talent_invitation (
 company_id uuid not null,
 assessment_id uuid not null,
 candidate_id uuid not null references devleague.app_user(id),
 invited_at timestamptz not null default clock_timestamp(),
 primary key(company_id,assessment_id,candidate_id),
 foreign key(company_id,assessment_id) references devleague.talent_assessment(company_id,id)
);
create index talent_invitation_candidate_idx on devleague.talent_invitation(candidate_id);
create table devleague.talent_consent (
 company_id uuid not null,
 assessment_id uuid not null,
 candidate_id uuid not null,
 allowed boolean not null,
 updated_at timestamptz not null default clock_timestamp(),
 primary key(company_id,assessment_id,candidate_id),
 foreign key(company_id,assessment_id,candidate_id) references devleague.talent_invitation(company_id,assessment_id,candidate_id)
);
create table devleague.talent_submission (
 company_id uuid not null,
 assessment_id uuid not null,
 candidate_id uuid not null,
 body text not null check(btrim(body) <> '' and char_length(body) <= 20000),
 submitted_at timestamptz not null default clock_timestamp(),
 primary key(company_id,assessment_id,candidate_id),
 foreign key(company_id,assessment_id,candidate_id) references devleague.talent_consent(company_id,assessment_id,candidate_id)
);
create table devleague.talent_feedback (
 company_id uuid not null,
 assessment_id uuid not null,
 candidate_id uuid not null,
 body text not null check(btrim(body) <> '' and char_length(body) <= 10000),
 released_at timestamptz,
 primary key(company_id,assessment_id,candidate_id),
 foreign key(company_id,assessment_id,candidate_id) references devleague.talent_submission(company_id,assessment_id,candidate_id)
);
revoke all on devleague.talent_company,devleague.talent_reviewer,devleague.talent_assessment,
 devleague.talent_invitation,devleague.talent_consent,devleague.talent_submission,devleague.talent_feedback from public;
