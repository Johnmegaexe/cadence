-- =============================================================================
-- Cadence To-Do List PWA — Supabase Postgres Schema, Hardened RLS & RPCs
-- Project: ToDoList (gesfcwinjbptxvhsuadu)
-- Idempotent and safe to re-run.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABLES
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  color text not null default '#6366F1',
  icon text not null default 'list',
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.list_shares (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  shared_with_user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('viewer', 'editor')),
  created_at timestamptz not null default now(),
  unique (list_id, shared_with_user_id)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 500),
  notes text,
  is_done boolean not null default false,
  due_date date,
  priority text not null default 'none' check (priority in ('none', 'low', 'medium', 'high')),
  position double precision not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast queries, RLS lookups, & drag-and-drop ordering
create index if not exists idx_lists_owner_pos on public.lists (owner_id, position);
create index if not exists idx_items_list_pos on public.items (list_id, position);
create index if not exists idx_items_list_done on public.items (list_id, is_done);
create index if not exists idx_items_created_by on public.items (created_by);
create index if not exists idx_list_shares_user on public.list_shares (shared_with_user_id);
create index if not exists idx_list_shares_list on public.list_shares (list_id);

-- Explicit table access (strictly no anon access)
revoke all on public.profiles, public.lists, public.list_shares, public.items from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lists, public.list_shares, public.items to authenticated;

-- -----------------------------------------------------------------------------
-- 2. TRIGGERS
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_lists_updated_at on public.lists;
create trigger trg_lists_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

drop trigger if exists trg_items_updated_at on public.items;
create trigger trg_items_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any users created before running this schema
insert into public.profiles (id, email, display_name)
select
  u.id,
  lower(u.email),
  coalesce(u.raw_user_meta_data ->> 'display_name', split_part(u.email, '@', 1))
from auth.users u
where u.email is not null
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 3. NON-RECURSIVE RLS HELPER FUNCTIONS (SECURITY DEFINER, AUTHENTICATED ONLY)
-- -----------------------------------------------------------------------------

create or replace function public.is_list_owner(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (select auth.uid()) is not null and exists (
    select 1
    from public.lists l
    where l.id = p_list_id
      and l.owner_id = (select auth.uid())
  );
$$;

create or replace function public.can_read_list(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (select auth.uid()) is not null and (
    exists (
      select 1
      from public.lists l
      where l.id = p_list_id
        and l.owner_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.list_shares ls
      where ls.list_id = p_list_id
        and ls.shared_with_user_id = (select auth.uid())
    )
  );
$$;

create or replace function public.can_edit_list(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (select auth.uid()) is not null and (
    exists (
      select 1
      from public.lists l
      where l.id = p_list_id
        and l.owner_id = (select auth.uid())
    )
    or exists (
      select 1
      from public.list_shares ls
      where ls.list_id = p_list_id
        and ls.shared_with_user_id = (select auth.uid())
        and ls.role = 'editor'
    )
  );
$$;

revoke execute on function public.is_list_owner(uuid) from public, anon;
revoke execute on function public.can_read_list(uuid) from public, anon;
revoke execute on function public.can_edit_list(uuid) from public, anon;
grant execute on function public.is_list_owner(uuid) to authenticated;
grant execute on function public.can_read_list(uuid) to authenticated;
grant execute on function public.can_edit_list(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (STRICT USER ISOLATION, EXPLICIT `TO authenticated`)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.lists enable row level security;
alter table public.list_shares enable row level security;
alter table public.items enable row level security;

-- Profiles: users can read/update only their own profile (collaborator emails come via RPC)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Lists: owner full access; shared users read-only on list metadata
-- Note: direct `owner_id = (select auth.uid())` check ensures INSERT ... RETURNING * succeeds
-- because newly inserted tuples are not yet visible inside SECURITY DEFINER lookups.
drop policy if exists "lists_select_accessible" on public.lists;
create policy "lists_select_accessible" on public.lists
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or public.can_read_list(id)
  );

drop policy if exists "lists_insert_own" on public.lists;
create policy "lists_insert_own" on public.lists
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "lists_update_owner" on public.lists;
create policy "lists_update_owner" on public.lists
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "lists_delete_owner" on public.lists;
create policy "lists_delete_owner" on public.lists
  for delete to authenticated
  using (owner_id = (select auth.uid()));

-- List shares: owner manages shares; recipient can see or leave their own share
drop policy if exists "list_shares_select" on public.list_shares;
create policy "list_shares_select" on public.list_shares
  for select to authenticated
  using (
    shared_with_user_id = (select auth.uid())
    or public.is_list_owner(list_id)
  );

drop policy if exists "list_shares_insert_owner" on public.list_shares;
create policy "list_shares_insert_owner" on public.list_shares
  for insert to authenticated
  with check (
    public.is_list_owner(list_id)
    and shared_with_user_id <> (select auth.uid())
  );

drop policy if exists "list_shares_update_owner" on public.list_shares;
create policy "list_shares_update_owner" on public.list_shares
  for update to authenticated
  using (public.is_list_owner(list_id))
  with check (public.is_list_owner(list_id));

drop policy if exists "list_shares_delete" on public.list_shares;
create policy "list_shares_delete" on public.list_shares
  for delete to authenticated
  using (
    public.is_list_owner(list_id)
    or shared_with_user_id = (select auth.uid())
  );

-- Items: accessible by owner + authorized collaborators only
drop policy if exists "items_select_accessible" on public.items;
create policy "items_select_accessible" on public.items
  for select to authenticated
  using (
    created_by = (select auth.uid())
    or public.can_read_list(list_id)
  );

drop policy if exists "items_insert_editable" on public.items;
create policy "items_insert_editable" on public.items
  for insert to authenticated
  with check (
    public.can_edit_list(list_id)
    and created_by = (select auth.uid())
  );

drop policy if exists "items_update_editable" on public.items;
create policy "items_update_editable" on public.items
  for update to authenticated
  using (public.can_edit_list(list_id))
  with check (public.can_edit_list(list_id));

drop policy if exists "items_delete_editable" on public.items;
create policy "items_delete_editable" on public.items
  for delete to authenticated
  using (public.can_edit_list(list_id));

-- -----------------------------------------------------------------------------
-- 5. ATOMIC RPCs (SHARING & REORDERING, AUTHENTICATED ONLY)
-- -----------------------------------------------------------------------------

create or replace function public.share_list_by_email(
  p_list_id uuid,
  p_email text,
  p_role text default 'editor'
)
returns table (
  id uuid,
  list_id uuid,
  shared_with_user_id uuid,
  email text,
  role text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target_user_id uuid;
  v_target_email text;
  v_share_id uuid;
  v_created_at timestamptz;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required.';
  end if;

  if not public.is_list_owner(p_list_id) then
    raise exception 'Only the list owner can share this list.';
  end if;

  if p_role not in ('viewer', 'editor') then
    raise exception 'Invalid role. Must be viewer or editor.';
  end if;

  v_target_email := lower(trim(coalesce(p_email, '')));
  if v_target_email = '' then
    raise exception 'Please enter an email address.';
  end if;

  select p.id into v_target_user_id
  from public.profiles p
  where lower(p.email) = v_target_email;

  if v_target_user_id is null then
    raise exception 'No Cadence account found for %. Ask them to sign up first.', v_target_email;
  end if;

  if v_target_user_id = (select auth.uid()) then
    raise exception 'You already own this list.';
  end if;

  insert into public.list_shares (list_id, shared_with_user_id, role)
  values (p_list_id, v_target_user_id, p_role)
  on conflict (list_id, shared_with_user_id)
  do update set role = excluded.role
  returning list_shares.id, list_shares.created_at into v_share_id, v_created_at;

  return query
  select v_share_id, p_list_id, v_target_user_id, v_target_email, p_role, v_created_at;
end;
$$;

create or replace function public.get_list_shares(p_list_id uuid)
returns table (
  id uuid,
  list_id uuid,
  shared_with_user_id uuid,
  email text,
  role text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required.';
  end if;

  if not public.is_list_owner(p_list_id) then
    raise exception 'Only the list owner can view collaborators.';
  end if;

  return query
  select ls.id, ls.list_id, ls.shared_with_user_id, p.email, ls.role, ls.created_at
  from public.list_shares ls
  join public.profiles p on p.id = ls.shared_with_user_id
  where ls.list_id = p_list_id
  order by ls.created_at asc;
end;
$$;

create or replace function public.reorder_items(
  p_list_id uuid,
  p_item_ids uuid[]
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required.';
  end if;

  if not public.can_edit_list(p_list_id) then
    raise exception 'You do not have permission to reorder items in this list.';
  end if;

  update public.items i
  set position = u.ord::double precision * 1000
  from unnest(p_item_ids) with ordinality as u(item_id, ord)
  where i.id = u.item_id
    and i.list_id = p_list_id;
end;
$$;

create or replace function public.reorder_lists(p_list_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required.';
  end if;

  update public.lists l
  set position = u.ord::double precision * 1000
  from unnest(p_list_ids) with ordinality as u(list_id, ord)
  where l.id = u.list_id
    and l.owner_id = (select auth.uid());
end;
$$;

revoke execute on function public.share_list_by_email(uuid, text, text) from public, anon;
revoke execute on function public.get_list_shares(uuid) from public, anon;
revoke execute on function public.reorder_items(uuid, uuid[]) from public, anon;
revoke execute on function public.reorder_lists(uuid[]) from public, anon;

grant execute on function public.share_list_by_email(uuid, text, text) to authenticated;
grant execute on function public.get_list_shares(uuid) to authenticated;
grant execute on function public.reorder_items(uuid, uuid[]) to authenticated;
grant execute on function public.reorder_lists(uuid[]) to authenticated;

-- -----------------------------------------------------------------------------
-- 6. REALTIME PUBLICATION (IDEMPOTENT)
-- -----------------------------------------------------------------------------

do $$
begin
  alter publication supabase_realtime add table public.lists;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.items;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.list_shares;
exception
  when duplicate_object then null;
end;
$$;
