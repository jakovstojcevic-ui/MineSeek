-- MineSeek security/performance hardening after initial schema.
create index if not exists server_votes_voter_idx on public.server_votes(voter_id);

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists "Users create own profile" on public.profiles;
create policy "Users create own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Public read published servers" on public.servers;
create policy "Public read published servers" on public.servers
  for select to anon, authenticated using (status = 'published' or owner_id = (select auth.uid()));
drop policy if exists "Authenticated owners create pending servers" on public.servers;
create policy "Authenticated owners create pending servers" on public.servers
  for insert to authenticated with check (owner_id = (select auth.uid()) and status = 'pending');
drop policy if exists "Owners update their server listings" on public.servers;
create policy "Owners update their server listings" on public.servers
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "Owners read their submissions" on public.server_submissions;
create policy "Owners read their submissions" on public.server_submissions
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "Owners create pending submissions" on public.server_submissions;
create policy "Owners create pending submissions" on public.server_submissions
  for insert to authenticated with check (owner_id = (select auth.uid()) and status = 'pending');

drop policy if exists "Users read own votes" on public.server_votes;
create policy "Users read own votes" on public.server_votes
  for select to authenticated using (voter_id = (select auth.uid()));
drop policy if exists "Users vote as themselves" on public.server_votes;
create policy "Users vote as themselves" on public.server_votes
  for insert to authenticated with check (voter_id = (select auth.uid()));

create or replace function public.guard_server_status_change()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     and new.status is distinct from old.status then
    raise exception 'Server listing status can only be changed by trusted moderation.';
  end if;
  return new;
end;
$$;
