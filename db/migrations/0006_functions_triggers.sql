-- Helpers, profile creation, firm onboarding and controlled write RPCs.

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

do $$
declare
  target_table text;
begin
  foreach target_table in array array[
    'firms', 'users', 'matters', 'documents', 'jurisdictions',
    'authorities', 'authority_sections', 'readings', 'notes', 'deadlines', 'drafts',
    'usage_counters'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', target_table);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      target_table
    );
  end loop;
end;
$$;

-- Every auth user gets a profile. Firm membership is deliberately left null
-- until onboarding creates or joins a firm.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, role, status)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'pupil',
    'active'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS helpers. SECURITY DEFINER avoids recursive policies on public.users.
create or replace function public.current_firm_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select u.firm_id
  from public.users u
  where u.id = auth.uid()
    and u.status = 'active';
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select u.role
  from public.users u
  where u.id = auth.uid()
    and u.status = 'active';
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'owner', false);
$$;

-- Firm creation is atomic and cannot be performed for another user.
create or replace function public.create_firm_for_user(p_name text, p_slug text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_existing_firm uuid;
  v_firm_id uuid;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 120 then
    raise exception 'INVALID_FIRM_NAME';
  end if;

  if p_slug !~ '^[a-z0-9-]{2,48}$' then
    raise exception 'INVALID_FIRM_SLUG';
  end if;

  select u.firm_id into v_existing_firm
  from public.users u
  where u.id = v_uid
  for update;

  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  if v_existing_firm is not null then
    raise exception 'ALREADY_IN_FIRM';
  end if;

  insert into public.firms (name, slug, created_by)
  values (trim(p_name), p_slug, v_uid)
  returning id into v_firm_id;

  update public.users
  set firm_id = v_firm_id, role = 'owner', status = 'active'
  where id = v_uid;

  return v_firm_id;
end;
$$;

create or replace function public.update_own_profile(p_full_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  if char_length(trim(p_full_name)) < 1 or char_length(trim(p_full_name)) > 120 then
    raise exception 'INVALID_NAME';
  end if;

  update public.users
  set full_name = trim(p_full_name)
  where id = auth.uid();
end;
$$;

create or replace function public.update_firm(p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_firm_id uuid := public.current_firm_id();
begin
  if not public.is_owner() or v_firm_id is null then
    raise exception 'NOT_AUTHORISED';
  end if;

  if char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 120 then
    raise exception 'INVALID_FIRM_NAME';
  end if;

  update public.firms
  set name = trim(p_name)
  where id = v_firm_id;
end;
$$;

-- Owners can change lawyer/pupil roles. Ownership transfer is deliberately not
-- part of Phase 1.
create or replace function public.set_member_role(p_user_id uuid, p_role public.user_role)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_firm_id uuid := public.current_firm_id();
  v_target_firm uuid;
  v_target_role public.user_role;
begin
  if not public.is_owner() or v_firm_id is null then
    raise exception 'NOT_AUTHORISED';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'CANNOT_CHANGE_OWN_ROLE';
  end if;

  if p_role = 'owner' then
    raise exception 'OWNERSHIP_TRANSFER_NOT_SUPPORTED';
  end if;

  select u.firm_id, u.role into v_target_firm, v_target_role
  from public.users u
  where u.id = p_user_id;

  if not found or v_target_firm is distinct from v_firm_id then
    raise exception 'MEMBER_NOT_FOUND';
  end if;

  if v_target_role = 'owner' then
    raise exception 'CANNOT_CHANGE_OWNER_ROLE';
  end if;

  update public.users
  set role = p_role
  where id = p_user_id and firm_id = v_firm_id;
end;
$$;

revoke all on function public.current_firm_id() from public;
revoke all on function public.current_user_role() from public;
revoke all on function public.is_owner() from public;
revoke all on function public.create_firm_for_user(text, text) from public;
revoke all on function public.update_own_profile(text) from public;
revoke all on function public.update_firm(text) from public;
revoke all on function public.set_member_role(uuid, public.user_role) from public;

grant execute on function public.current_firm_id() to authenticated;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.create_firm_for_user(text, text) to authenticated;
grant execute on function public.update_own_profile(text) to authenticated;
grant execute on function public.update_firm(text) to authenticated;
grant execute on function public.set_member_role(uuid, public.user_role) to authenticated;
