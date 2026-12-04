-- Kavelli · Phase 1 foundation
-- Identity, workspaces (tenants), memberships, platform admins, role profiles, audit log.
-- Every table has RLS enabled. Writes that span tables go through SECURITY DEFINER functions
-- that validate the caller with auth.uid().

create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.account_role as enum ('creator', 'brand', 'agency', 'admin');
create type public.workspace_kind as enum ('creator', 'brand', 'agency');
create type public.member_role as enum ('owner', 'admin', 'member', 'viewer');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One row per auth user. Created by trigger on auth.users insert.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  -- Chosen at onboarding. Never 'admin' (admin is granted via platform_admins only).
  account_role public.account_role check (account_role is distinct from 'admin'),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Platform administrators. Writable only with the service role.
create table public.platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  granted_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

-- Tenant boundary. All business data hangs off an organization ("workspace").
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  kind public.workspace_kind not null,
  name text not null check (char_length(name) between 1 and 120),
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.member_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index organization_members_user_idx on public.organization_members (user_id);

create table public.creator_profiles (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  handle extensions.citext not null unique check (handle ~ '^[a-z0-9_.]{3,30}$'),
  bio text check (char_length(bio) <= 500),
  niches text[] not null default '{}' check (cardinality(niches) <= 5),
  location text check (char_length(location) <= 80),
  updated_at timestamptz not null default now()
);

create table public.brand_profiles (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  company_name text not null check (char_length(company_name) between 1 and 120),
  website text check (website is null or website ~ '^https?://'),
  industry text check (char_length(industry) <= 80),
  company_size text check (company_size in ('1-10', '11-50', '51-200', '201-1000', '1000+')),
  updated_at timestamptz not null default now()
);

create table public.agency_profiles (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  website text check (website is null or website ~ '^https?://'),
  roster_size text check (roster_size in ('1-5', '6-20', '21-50', '51+')),
  updated_at timestamptz not null default now()
);

-- Append-only security/audit trail. Written by SECURITY DEFINER functions only.
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  organization_id uuid references public.organizations (id) on delete set null,
  action text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_log_org_idx on public.audit_log (organization_id, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger organizations_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();
create trigger creator_profiles_updated_at before update on public.creator_profiles
  for each row execute function public.set_updated_at();
create trigger brand_profiles_updated_at before update on public.brand_profiles
  for each row execute function public.set_updated_at();
create trigger agency_profiles_updated_at before update on public.agency_profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Authorization helpers (SECURITY DEFINER so policies don't recurse through RLS)
-- ---------------------------------------------------------------------------
create function public.is_platform_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;

create function public.is_org_member(org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = org and user_id = auth.uid()
  );
$$;

create function public.has_org_role(org uuid, roles public.member_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members
    where organization_id = org and user_id = auth.uid() and role = any (roles)
  );
$$;

-- True if the caller shares at least one workspace with the given user.
create function public.shares_org_with(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.organization_members mine
    join public.organization_members theirs using (organization_id)
    where mine.user_id = auth.uid() and theirs.user_id = other
  );
$$;

-- ---------------------------------------------------------------------------
-- New user → profile row
-- ---------------------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Onboarding: atomically create workspace + owner membership + role profile.
-- Called from a server action after Zod validation; validated again here.
-- ---------------------------------------------------------------------------
create function public.complete_onboarding(
  p_role public.account_role,
  p_display_name text,
  p_workspace_name text,
  p_details jsonb default '{}'
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_org uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if p_role is null or p_role = 'admin' then
    raise exception 'invalid account role' using errcode = '22023';
  end if;
  if exists (select 1 from public.profiles where id = v_uid and onboarding_completed_at is not null) then
    raise exception 'onboarding already completed' using errcode = '23505';
  end if;

  insert into public.organizations (kind, name, created_by)
  values (p_role::text::public.workspace_kind, btrim(p_workspace_name), v_uid)
  returning id into v_org;

  insert into public.organization_members (organization_id, user_id, role)
  values (v_org, v_uid, 'owner');

  if p_role = 'creator' then
    insert into public.creator_profiles (organization_id, handle, bio, niches, location)
    values (
      v_org,
      lower(p_details ->> 'handle'),
      nullif(btrim(p_details ->> 'bio'), ''),
      coalesce(array(select jsonb_array_elements_text(p_details -> 'niches')), '{}'),
      nullif(btrim(p_details ->> 'location'), '')
    );
  elsif p_role = 'brand' then
    insert into public.brand_profiles (organization_id, company_name, website, industry, company_size)
    values (
      v_org,
      btrim(p_workspace_name),
      nullif(btrim(p_details ->> 'website'), ''),
      nullif(btrim(p_details ->> 'industry'), ''),
      nullif(p_details ->> 'company_size', '')
    );
  else
    insert into public.agency_profiles (organization_id, website, roster_size)
    values (
      v_org,
      nullif(btrim(p_details ->> 'website'), ''),
      nullif(p_details ->> 'roster_size', '')
    );
  end if;

  update public.profiles
     set account_role = p_role,
         display_name = btrim(p_display_name),
         onboarding_completed_at = now()
   where id = v_uid;

  insert into public.audit_log (actor_id, organization_id, action, metadata)
  values (v_uid, v_org, 'onboarding.completed', jsonb_build_object('role', p_role));

  return v_org;
end $$;

-- ---------------------------------------------------------------------------
-- Privileges: least privilege first, then RLS on top.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

-- Objects created by later migrations start with no client privileges; each migration grants explicitly.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;

grant select on public.platform_admins to authenticated;

grant select on public.organizations to authenticated;
grant update (name) on public.organizations to authenticated;

grant select on public.organization_members to authenticated;

grant select on public.creator_profiles to authenticated;
grant update (bio, niches, location) on public.creator_profiles to authenticated;

grant select on public.brand_profiles to authenticated;
grant update (website, industry, company_size) on public.brand_profiles to authenticated;

grant select on public.agency_profiles to authenticated;
grant update (website, roster_size) on public.agency_profiles to authenticated;

grant select on public.audit_log to authenticated;

grant execute on function public.is_platform_admin() to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.member_role[]) to authenticated;
grant execute on function public.shares_org_with(uuid) to authenticated;
grant execute on function public.complete_onboarding(public.account_role, text, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.platform_admins enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.agency_profiles enable row level security;
alter table public.audit_log enable row level security;

-- profiles
create policy "profiles: read own, co-members, or admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.shares_org_with(id) or public.is_platform_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- platform_admins: a user may only see whether they themselves are an admin.
create policy "platform_admins: read own" on public.platform_admins
  for select to authenticated using (user_id = auth.uid());

-- organizations
create policy "organizations: members and admins read" on public.organizations
  for select to authenticated
  using (public.is_org_member(id) or public.is_platform_admin());
create policy "organizations: owners/admins update" on public.organizations
  for update to authenticated
  using (public.has_org_role(id, array['owner', 'admin']::public.member_role[]))
  with check (public.has_org_role(id, array['owner', 'admin']::public.member_role[]));

-- organization_members
create policy "members: co-members and admins read" on public.organization_members
  for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_admin());

-- role profiles: read by members (public discovery arrives with the marketplace via a dedicated view)
create policy "creator_profiles: members and admins read" on public.creator_profiles
  for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_admin());
create policy "creator_profiles: owners/admins update" on public.creator_profiles
  for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]))
  with check (public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]));

create policy "brand_profiles: members and admins read" on public.brand_profiles
  for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_admin());
create policy "brand_profiles: owners/admins update" on public.brand_profiles
  for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]))
  with check (public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]));

create policy "agency_profiles: members and admins read" on public.agency_profiles
  for select to authenticated
  using (public.is_org_member(organization_id) or public.is_platform_admin());
create policy "agency_profiles: owners/admins update" on public.agency_profiles
  for update to authenticated
  using (public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]))
  with check (public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]));

-- audit_log: platform admins and org owners/admins read; nobody writes directly.
create policy "audit_log: admins and org owners read" on public.audit_log
  for select to authenticated
  using (
    public.is_platform_admin()
    or (organization_id is not null
        and public.has_org_role(organization_id, array['owner', 'admin']::public.member_role[]))
  );
