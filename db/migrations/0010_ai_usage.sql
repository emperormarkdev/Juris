-- AI quota reservation and audit. Client code cannot insert audit rows; the
-- SECURITY DEFINER functions below are the only write path.

alter table public.strategies
  add column if not exists kind text not null default 'case'
  check (kind in ('case', 'opposing'));

-- Extraction text is written through this controlled function so the browser
-- never receives direct insert access to document chunks.
create or replace function public.replace_document_chunks(
  p_document_id uuid,
  p_chunks jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_firm uuid := public.current_firm_id();
  v_role public.user_role := public.current_user_role();
  v_matter uuid;
  v_item jsonb;
begin
  if v_firm is null or v_role not in ('owner', 'lawyer') then
    raise exception 'NOT_AUTHORISED';
  end if;

  select d.matter_id into v_matter
  from public.documents d
  where d.id = p_document_id and d.firm_id = v_firm;

  if not found then
    raise exception 'DOCUMENT_NOT_FOUND';
  end if;

  if jsonb_typeof(p_chunks) <> 'array' then
    raise exception 'INVALID_CHUNKS';
  end if;

  delete from public.document_chunks where document_id = p_document_id;

  for v_item in select value from jsonb_array_elements(p_chunks)
  loop
    insert into public.document_chunks (
      firm_id, matter_id, document_id, chunk_index, page_number,
      content, char_start, char_end, tsv
    )
    values (
      v_firm,
      v_matter,
      p_document_id,
      coalesce((v_item ->> 'chunk_index')::integer, 0),
      nullif(v_item ->> 'page_number', '')::integer,
      v_item ->> 'content',
      nullif(v_item ->> 'char_start', '')::integer,
      nullif(v_item ->> 'char_end', '')::integer,
      to_tsvector('english', coalesce(v_item ->> 'content', ''))
    );
  end loop;
end;
$$;

create or replace function public.ai_limit_for_firm(p_firm_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    case
      when jsonb_typeof(f.settings -> 'ai_monthly_limit') = 'number'
        then (f.settings ->> 'ai_monthly_limit')::integer
      when f.plan = 'trial' then 50
      when f.plan = 'solo' then 300
      else 1500
    end,
    50
  )
  from public.firms f
  where f.id = p_firm_id;
$$;

create or replace function public.reserve_ai_generation(
  p_feature public.ai_feature,
  p_matter_id uuid,
  p_provider text,
  p_model text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_firm uuid := public.current_firm_id();
  v_role public.user_role := public.current_user_role();
  v_period date := date_trunc('month', now())::date;
  v_limit integer;
  v_used integer;
  v_id uuid;
begin
  if v_uid is null or v_firm is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  if v_role not in ('owner', 'lawyer') then
    raise exception 'NOT_AUTHORISED';
  end if;
  if p_matter_id is not null and not exists (
    select 1 from public.matters m where m.id = p_matter_id and m.firm_id = v_firm
  ) then
    raise exception 'MATTER_NOT_FOUND';
  end if;

  v_limit := public.ai_limit_for_firm(v_firm);

  insert into public.usage_counters (firm_id, period_start, feature, count, limit_value)
  values (v_firm, v_period, p_feature, 0, v_limit)
  on conflict (firm_id, period_start, feature) do update
    set limit_value = excluded.limit_value
  returning count into v_used;

  if v_used >= v_limit then
    raise exception 'AI_QUOTA_EXCEEDED';
  end if;

  update public.usage_counters
  set count = count + 1, updated_at = now()
  where firm_id = v_firm and period_start = v_period and feature = p_feature;

  insert into public.ai_generations (
    firm_id, matter_id, user_id, feature, provider, model, status
  )
  values (v_firm, p_matter_id, v_uid, p_feature, p_provider, p_model, 'running')
  returning id into v_id;

  return v_id;
end;
$$;

create or replace function public.complete_ai_generation(
  p_id uuid,
  p_status public.generation_status,
  p_input_tokens integer,
  p_output_tokens integer,
  p_latency_ms integer,
  p_request_hash text,
  p_error_code text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_firm uuid := public.current_firm_id();
begin
  if v_firm is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  update public.ai_generations
  set status = p_status,
      input_tokens = p_input_tokens,
      output_tokens = p_output_tokens,
      latency_ms = p_latency_ms,
      request_hash = p_request_hash,
      error_code = p_error_code
  where id = p_id
    and firm_id = v_firm
    and user_id = auth.uid();
end;
$$;

create or replace function public.get_usage_summary()
returns table (feature public.ai_feature, used integer, limit_value integer)
language sql
stable
security definer
set search_path = public
as $$
  with firm as (
    select public.current_firm_id() as id
  ),
  features as (
    select unnest(enum_range(null::public.ai_feature)) as feature
  )
  select
    f.feature,
    coalesce(u.count, 0)::integer as used,
    coalesce(u.limit_value, public.ai_limit_for_firm(firm.id), 0)::integer as limit_value
  from features f
  cross join firm
  left join public.usage_counters u
    on u.firm_id = firm.id
   and u.feature = f.feature
   and u.period_start = date_trunc('month', now())::date
  where firm.id is not null
  order by f.feature;
$$;

revoke all on function public.replace_document_chunks(uuid, jsonb) from public;
revoke all on function public.ai_limit_for_firm(uuid) from public;
revoke all on function public.reserve_ai_generation(public.ai_feature, uuid, text, text) from public;
revoke all on function public.complete_ai_generation(uuid, public.generation_status, integer, integer, integer, text, text) from public;
revoke all on function public.get_usage_summary() from public;

grant execute on function public.replace_document_chunks(uuid, jsonb) to authenticated;
grant execute on function public.ai_limit_for_firm(uuid) to authenticated;
grant execute on function public.reserve_ai_generation(public.ai_feature, uuid, text, text) to authenticated;
grant execute on function public.complete_ai_generation(uuid, public.generation_status, integer, integer, integer, text, text) to authenticated;
grant execute on function public.get_usage_summary() to authenticated;
