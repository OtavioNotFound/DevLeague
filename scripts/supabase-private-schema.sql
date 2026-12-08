revoke all on schema devleague from public, anon, authenticated;
revoke all on all tables in schema devleague from public, anon, authenticated;
revoke all on all sequences in schema devleague from public, anon, authenticated;
revoke all on all functions in schema devleague from public, anon, authenticated;
alter default privileges for role postgres in schema devleague revoke all on tables from public, anon, authenticated;
alter default privileges for role postgres in schema devleague revoke all on sequences from public, anon, authenticated;
alter default privileges for role postgres in schema devleague revoke execute on functions from public, anon, authenticated;
do $security$ declare item record; begin
 for item in select tablename from pg_tables where schemaname='devleague' loop
  execute format('alter table devleague.%I enable row level security',item.tablename);
 end loop;
end $security$;
alter function devleague.education_guard_published_version() set search_path = pg_catalog, devleague;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;