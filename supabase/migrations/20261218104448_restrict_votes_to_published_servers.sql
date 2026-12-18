-- Only allow authenticated users to vote for servers visible in the public directory.
-- The voter must still match auth.uid(), and the unique(server_id, voter_id)
-- constraint continues to enforce one vote per user per server.

drop policy if exists "Users vote as themselves" on public.server_votes;

create policy "Users vote as themselves"
on public.server_votes
for insert
to authenticated
with check (
  voter_id = (select auth.uid())
  and exists (
    select 1
    from public.servers as s
    where s.id = server_votes.server_id
      and s.status = 'published'
  )
);

comment on policy "Users vote as themselves" on public.server_votes is
  'Users may cast one vote as themselves, and only for a currently published server.';
