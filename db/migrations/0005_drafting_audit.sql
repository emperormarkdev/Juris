-- Snapshots, strategies, notes, drafts, deadlines, audit and usage counters.

create table if not exists public.snapshots (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  version integer not null check (version >= 1),
  data jsonb not null default '{}'::jsonb,
  edited_paths text[] not null default '{}',
  generation_id uuid,
  model text,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint snapshots_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade,
  unique (matter_id, version)
);

create table if not exists public.strategies (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  snapshot_id uuid references public.snapshots (id) on delete set null,
  side public.matter_side not null,
  data jsonb not null default '{}'::jsonb,
  generation_id uuid,
  model text,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint strategies_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade
);

create index if not exists strategies_matter_idx on public.strategies (matter_id, created_at desc);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  author_id uuid references public.users (id) on delete set null,
  body text not null check (char_length(body) <= 50000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade
);

create index if not exists notes_matter_idx on public.notes (matter_id, created_at desc);

create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  title text not null,
  due_date date not null,
  basis text,
  source_document_id uuid,
  source_chunk_id uuid,
  confidence public.confidence_label not null default 'moderate',
  status public.deadline_status not null default 'open',
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deadlines_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade,
  constraint deadlines_document_fk foreign key (firm_id, source_document_id)
    references public.documents (firm_id, id) on delete set null
);

create index if not exists deadlines_matter_idx on public.deadlines (matter_id, due_date);

create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  template_id text,
  title text not null,
  doc_type text not null default 'other',
  current_version integer not null default 0,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint drafts_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade
);

create index if not exists drafts_matter_idx on public.drafts (matter_id, updated_at desc);

create table if not exists public.draft_versions (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  draft_id uuid not null references public.drafts (id) on delete cascade,
  version integer not null check (version >= 1),
  content jsonb not null default '{}'::jsonb,
  plain_text text not null default '',
  source public.draft_source not null,
  generation_id uuid,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (draft_id, version)
);

create index if not exists draft_versions_draft_idx
  on public.draft_versions (draft_id, version desc);

create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid,
  user_id uuid references public.users (id) on delete set null,
  feature public.ai_feature not null,
  provider text not null,
  model text not null,
  prompt_version text,
  status public.generation_status not null default 'queued',
  input_tokens integer check (input_tokens is null or input_tokens >= 0),
  output_tokens integer check (output_tokens is null or output_tokens >= 0),
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  error_code text,
  request_hash text,
  created_at timestamptz not null default now()
);

-- Deliberately no prompt or completion columns: audit rows must never contain
-- privileged document contents or model output.

create index if not exists ai_generations_firm_created_idx
  on public.ai_generations (firm_id, created_at desc);
create index if not exists ai_generations_matter_idx
  on public.ai_generations (matter_id, created_at desc);
create index if not exists ai_generations_user_idx
  on public.ai_generations (user_id, created_at desc);

create table if not exists public.usage_counters (
  firm_id uuid not null references public.firms (id) on delete cascade,
  period_start date not null,
  feature public.ai_feature not null,
  count integer not null default 0 check (count >= 0),
  limit_value integer check (limit_value is null or limit_value >= 0),
  updated_at timestamptz not null default now(),
  primary key (firm_id, period_start, feature)
);
