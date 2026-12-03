-- MHAP Financials: database setup
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Safe by design: Row Level Security is on for every table, so each person's
-- personal data is readable only by them, and family data only by that family.

-- 1. Personal data: one row per document (settings, and one per month of transactions)
create table if not exists public.user_data (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  doc        text not null,
  body       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, doc)
);

-- 2. Families, their members, and what each member logs for the family
create table if not exists public.families (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default 'Our family',
  settings    jsonb not null default '{}'::jsonb,
  invite_code text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  created_by  uuid not null default auth.uid() references auth.users(id),
  created_at  timestamptz not null default now()
);

create table if not exists public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick      text not null default '',
  income    numeric,
  joined_at timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table if not exists public.family_entries (
  id         uuid primary key default gen_random_uuid(),
  family_id  uuid not null references public.families(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  d          date not null default current_date,
  amt        numeric not null check (amt >= 0),
  kind       text not null check (kind in ('expense', 'goal', 'settle')),
  cat        text,
  goal       text,
  to_user    uuid,
  note       text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists family_entries_family_date on public.family_entries (family_id, d);

-- 3. Row Level Security on every table
alter table public.user_data      enable row level security;
alter table public.families       enable row level security;
alter table public.family_members enable row level security;
alter table public.family_entries enable row level security;

-- Helper: is the signed-in person a member of this family?
create or replace function public.is_member(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.family_members where family_id = fid and user_id = auth.uid())
$$;

-- Personal data: only its owner can read or write it
drop policy if exists "own data" on public.user_data;
create policy "own data" on public.user_data for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Families: members can see and edit their family's shared settings
drop policy if exists "members read family" on public.families;
create policy "members read family" on public.families for select to authenticated
  using (public.is_member(id));
drop policy if exists "members update family" on public.families;
create policy "members update family" on public.families for update to authenticated
  using (public.is_member(id)) with check (public.is_member(id));

-- Members: see your family's members; change or remove only your own membership
drop policy if exists "members see members" on public.family_members;
create policy "members see members" on public.family_members for select to authenticated
  using (public.is_member(family_id));
drop policy if exists "update own membership" on public.family_members;
create policy "update own membership" on public.family_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "leave family" on public.family_members;
create policy "leave family" on public.family_members for delete to authenticated
  using (user_id = auth.uid());

-- Family entries: the whole family reads them; each person adds, edits and deletes only their own
drop policy if exists "members read entries" on public.family_entries;
create policy "members read entries" on public.family_entries for select to authenticated
  using (public.is_member(family_id));
drop policy if exists "add own entries" on public.family_entries;
create policy "add own entries" on public.family_entries for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(family_id));
drop policy if exists "edit own entries" on public.family_entries;
create policy "edit own entries" on public.family_entries for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member(family_id));
drop policy if exists "delete own entries" on public.family_entries;
create policy "delete own entries" on public.family_entries for delete to authenticated
  using (user_id = auth.uid());

-- 4. Creating and joining a family (with an invite code)
create or replace function public.create_family(fname text) returns public.families
language plpgsql security definer set search_path = public as $$
declare f public.families;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into public.families (name, created_by)
    values (coalesce(nullif(trim(fname), ''), 'Our family'), auth.uid())
    returning * into f;
  insert into public.family_members (family_id, user_id) values (f.id, auth.uid());
  return f;
end $$;

create or replace function public.join_family(code text) returns public.families
language plpgsql security definer set search_path = public as $$
declare f public.families;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into f from public.families where invite_code = upper(trim(code));
  if not found then raise exception 'No family has that invite code'; end if;
  insert into public.family_members (family_id, user_id) values (f.id, auth.uid())
    on conflict do nothing;
  return f;
end $$;

-- 4b. The person who started a family can remove a member (run this file again to add it)
create or replace function public.remove_member(fid uuid, uid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not exists (select 1 from public.families where id = fid and created_by = auth.uid()) then
    raise exception 'Only the person who started the family can remove members';
  end if;
  if uid = auth.uid() then raise exception 'Use Leave family to remove yourself'; end if;
  delete from public.family_members where family_id = fid and user_id = uid;
end $$;
revoke all on function public.remove_member(uuid, uuid) from public, anon;
grant execute on function public.remove_member(uuid, uuid) to authenticated;

-- 5. Access: signed-in people only, nothing for anonymous visitors
revoke all on public.user_data, public.families, public.family_members, public.family_entries from anon;
grant select, insert, update, delete on public.user_data      to authenticated;
grant select, update                 on public.families       to authenticated;
grant select, update, delete         on public.family_members to authenticated;
grant select, insert, update, delete on public.family_entries to authenticated;

revoke all on function public.is_member(uuid)      from public, anon;
revoke all on function public.create_family(text)  from public, anon;
revoke all on function public.join_family(text)    from public, anon;
grant execute on function public.is_member(uuid)     to authenticated;
grant execute on function public.create_family(text) to authenticated;
grant execute on function public.join_family(text)   to authenticated;

-- 6. Live updates for the Family tabs
do $$
begin
  begin alter publication supabase_realtime add table public.family_entries; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.family_members; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.families;       exception when duplicate_object then null; end;
end $$;
