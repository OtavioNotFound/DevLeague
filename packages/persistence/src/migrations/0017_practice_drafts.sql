-- Additive: no catalog content, existing records or Education tables are changed.
create table devleague.practice_draft (
  user_id uuid not null references devleague.app_user(id) on delete cascade,
  problem_version_id uuid not null,
  language_key text not null,
  source text not null check (octet_length(source) <= 65536),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, problem_version_id, language_key),
  foreign key (problem_version_id, language_key)
    references devleague.starter_code(problem_version_id, language_key) on delete cascade
);
create index practice_draft_version_idx on devleague.practice_draft(problem_version_id, language_key);
revoke all on devleague.practice_draft from public;
alter table devleague.practice_draft enable row level security;
alter table devleague.practice_draft force row level security;
-- Only trusted NestJS persistence code sets this transaction-local context.
-- No Data API grants; auth subjects are not internal app_user IDs.
create policy practice_draft_owner on devleague.practice_draft
  using (user_id = nullif(current_setting('devleague.practice_user_id', true), '')::uuid)
  with check (user_id = nullif(current_setting('devleague.practice_user_id', true), '')::uuid);
do $$
declare role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      execute format('revoke all on devleague.practice_draft from %I', role_name);
    end if;
  end loop;
end $$;
