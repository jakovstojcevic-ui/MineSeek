grant select on table public.servers to anon, authenticated;
grant select, insert on table public.server_submissions to authenticated;
grant select, insert on table public.server_votes to authenticated;

alter table public.servers
  add column votes_count integer not null default 0
  constraint servers_votes_count_nonnegative check (votes_count >= 0);

update public.servers as s
set votes_count = (
  select count(*)::integer
  from public.server_votes as v
  where v.server_id = s.id
);

create or replace function public.refresh_server_vote_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_server_id uuid;
begin
  if tg_op = 'INSERT' then
    target_server_id := new.server_id;
  else
    target_server_id := old.server_id;
  end if;

  update public.servers
  set votes_count = (
    select count(*)::integer
    from public.server_votes
    where server_id = target_server_id
  )
  where id = target_server_id;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.refresh_server_vote_count() from public, anon, authenticated;

create trigger server_votes_refresh_count
after insert or delete on public.server_votes
for each row execute function public.refresh_server_vote_count();
