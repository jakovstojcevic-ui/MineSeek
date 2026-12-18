-- MineSeek initial backend schema proposal.
-- Applied to the connected Supabase project on 2026-12-15.
-- The frontend is not yet wired to these tables; review the moderation/auth flow before opening public writes.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.servers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  name text not null check (char_length(name) between 2 and 64),
  tagline text not null check (char_length(tagline) between 2 and 100),
  description text not null check (char_length(description) between 30 and 2000),
  address text not null,
  port integer not null default 25565 check (port between 1 and 65535),
  edition text not null default 'Java' check (edition in ('Java', 'Bedrock')),
  version text not null,
  region text not null,
  game_modes text[] not null default '{}',
  discord_url text,
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.server_submissions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 64),
  tagline text not null check (char_length(tagline) between 2 and 100),
  description text not null check (char_length(description) between 30 and 2000),
  address text not null,
  port integer not null default 25565 check (port between 1 and 65535),
  edition text not null default 'Java' check (edition in ('Java', 'Bedrock')),
  version text not null,
  region text not null,
  game_modes text[] not null default '{}',
  discord_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderator_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.server_votes (
  id uuid primary key default gen_random_uuid(),
  server_id uuid not null references public.servers(id) on delete cascade,
  voter_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (server_id, voter_id)
);

create index if not exists servers_status_created_idx on public.servers(status, created_at desc);
create index if not exists servers_owner_idx on public.servers(owner_id);
create index if not exists submissions_owner_created_idx on public.server_submissions(owner_id, created_at desc);
create index if not exists submissions_status_created_idx on public.server_submissions(status, created_at desc);
create index if not exists votes_server_idx on public.server_votes(server_id);

-- Keep publication/moderation status server-controlled; client owners may edit listing details but cannot publish them.
create or replace function public.guard_server_status_change()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.role() <> 'service_role' and new.status is distinct from old.status then
    raise exception 'Server listing status can only be changed by trusted moderation.';
  end if;
  return new;
end;
$$;

create trigger servers_status_guard
  before update on public.servers
  for each row execute function public.guard_server_status_change();

alter table public.profiles enable row level security;
alter table public.servers enable row level security;
alter table public.server_submissions enable row level security;
alter table public.server_votes enable row level security;

-- Profiles: users can read/update their own profile only.
create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "Users create own profile" on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy "Users update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Server directory: published listings are public; owners can see their own drafts too.
create policy "Public read published servers" on public.servers
  for select to anon, authenticated using (status = 'published' or owner_id = auth.uid());
create policy "Authenticated owners create pending servers" on public.servers
  for insert to authenticated with check (owner_id = auth.uid() and status = 'pending');
create policy "Owners update their server listings" on public.servers
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Submissions: only the submitter can view their own request; moderation uses trusted server-side service role.
create policy "Owners read their submissions" on public.server_submissions
  for select to authenticated using (owner_id = auth.uid());
create policy "Owners create pending submissions" on public.server_submissions
  for insert to authenticated with check (owner_id = auth.uid() and status = 'pending');

-- Votes: users can view and create only their own votes; one vote per server per user.
create policy "Users read own votes" on public.server_votes
  for select to authenticated using (voter_id = auth.uid());
create policy "Users vote as themselves" on public.server_votes
  for insert to authenticated with check (voter_id = auth.uid());

-- No client-facing policy can approve/reject submissions or publish/suspend listings.
-- Moderation must be implemented in a trusted server-side endpoint using the service role key.
-- Never expose the Supabase service role key in the browser bundle.
