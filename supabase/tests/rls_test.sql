-- RLS and authorization tests. Each block raises on failure; the runner stops at the first error.
\set ON_ERROR_STOP on
set client_min_messages = warning;

-- Fixtures (as superuser)
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'creator@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'brand@test.local'),
  ('00000000-0000-0000-0000-00000000000c', 'outsider@test.local'),
  ('00000000-0000-0000-0000-00000000000d', 'admin@test.local');
insert into public.platform_admins (user_id) values ('00000000-0000-0000-0000-00000000000d');

-- T1: trigger created a profile per user
do $$ begin
  if (select count(*) from public.profiles) <> 4 then raise exception 'T1 profiles trigger failed'; end if;
end $$;

-- T2: anon cannot read anything
set role anon;
do $$ begin
  perform 1 from public.profiles limit 1;
  raise exception 'T2 anon could read profiles';
exception when insufficient_privilege then null;
end $$;
reset role;

-- T3: creator completes onboarding
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
select null from public.complete_onboarding('creator', 'Ava Rose', 'Ava Rose Studio',
  '{"handle":"ava.rose","niches":["beauty","travel"],"bio":"Hi"}'::jsonb);
do $$ begin
  if (select account_role from public.profiles where id = auth.uid()) <> 'creator' then
    raise exception 'T3 role not set'; end if;
  if (select count(*) from public.creator_profiles) <> 1 then raise exception 'T3 creator profile not visible'; end if;
end $$;

-- T4: onboarding cannot be repeated
do $$ begin
  perform public.complete_onboarding('brand', 'x', 'x', '{}'::jsonb);
  raise exception 'T4 second onboarding allowed';
exception when unique_violation then null;
end $$;
reset role;

-- T5: brand cannot self-assign admin; then onboards as brand
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
set role authenticated;
do $$ begin
  perform public.complete_onboarding('admin', 'x', 'x', '{}'::jsonb);
  raise exception 'T5 admin self-assign allowed';
exception when invalid_parameter_value then null;
end $$;
select null from public.complete_onboarding('brand', 'Bo', 'Bloom Skincare',
  '{"website":"https://bloom.example","industry":"Beauty","company_size":"11-50"}'::jsonb);

-- T6: tenant isolation — brand sees only its own workspace and cannot see the creator's
do $$ begin
  if (select count(*) from public.organizations) <> 1 then raise exception 'T6 brand sees other orgs'; end if;
  if (select count(*) from public.creator_profiles) <> 0 then raise exception 'T6 brand sees creator profile'; end if;
  if (select count(*) from public.organization_members) <> 1 then raise exception 'T6 brand sees other members'; end if;
  if (select count(*) from public.profiles) <> 1 then raise exception 'T6 brand sees other profiles'; end if;
end $$;

-- T7: brand cannot update the creator's workspace (RLS filters it to 0 rows)
do $$ declare n int; begin
  update public.organizations set name = 'pwned' where kind = 'creator';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'T7 cross-tenant update succeeded'; end if;
end $$;

-- T8: users cannot escalate via direct writes
do $$ begin
  update public.profiles set account_role = 'admin' where id = auth.uid();
  raise exception 'T8 account_role column update allowed';
exception when insufficient_privilege then null;
end $$;
do $$ begin
  insert into public.platform_admins (user_id) values (auth.uid());
  raise exception 'T8 self-insert into platform_admins allowed';
exception when insufficient_privilege then null;
end $$;
do $$ begin
  insert into public.organization_members (organization_id, user_id, role)
  select id, auth.uid(), 'owner' from public.organizations limit 1;
  raise exception 'T8 direct membership insert allowed';
exception when insufficient_privilege then null;
end $$;
do $$ begin
  insert into public.audit_log (action) values ('forged');
  raise exception 'T8 direct audit insert allowed';
exception when insufficient_privilege then null;
end $$;

-- T9: brand can update own allowed columns
do $$ declare n int; begin
  update public.brand_profiles set industry = 'Skincare';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'T9 own update failed'; end if;
end $$;
reset role;

-- T10: outsider with no workspace sees nothing but own profile; is not admin
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
set role authenticated;
do $$ begin
  if (select count(*) from public.organizations) <> 0 then raise exception 'T10 outsider sees orgs'; end if;
  if (select count(*) from public.profiles) <> 1 then raise exception 'T10 outsider sees profiles'; end if;
  if public.is_platform_admin() then raise exception 'T10 outsider is admin'; end if;
  if (select count(*) from public.audit_log) <> 0 then raise exception 'T10 outsider sees audit log'; end if;
end $$;

-- T11: handle uniqueness (case-insensitive) and validation
do $$ begin
  perform public.complete_onboarding('creator', 'Copy', 'Copy', '{"handle":"AVA.ROSE"}'::jsonb);
  raise exception 'T11 duplicate handle allowed';
exception when unique_violation then null;
end $$;
do $$ begin
  perform public.complete_onboarding('creator', 'Bad', 'Bad', '{"handle":"no spaces!"}'::jsonb);
  raise exception 'T11 invalid handle allowed';
exception when check_violation then null;
end $$;
reset role;

-- T12: platform admin can read across tenants
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
set role authenticated;
do $$ begin
  if not public.is_platform_admin() then raise exception 'T12 admin not detected'; end if;
  if (select count(*) from public.organizations) <> 2 then raise exception 'T12 admin cannot see orgs'; end if;
  if (select count(*) from public.audit_log) <> 2 then raise exception 'T12 admin cannot see audit log'; end if;
end $$;
reset role;

-- T13: unauthenticated RPC call is rejected
set request.jwt.claim.sub = '';
set role authenticated;
do $$ begin
  perform public.complete_onboarding('creator', 'x', 'x', '{"handle":"ghost"}'::jsonb);
  raise exception 'T13 unauthenticated onboarding allowed';
exception when insufficient_privilege then null;
end $$;
reset role;

-- T14: every public table has RLS enabled
do $$ declare t text; begin
  select string_agg(relname, ', ') into t from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
  if t is not null then raise exception 'T14 tables without RLS: %', t; end if;
end $$;

\echo 'All RLS tests passed (T1–T14).'
