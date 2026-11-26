-- Reference data: jurisdictions, packs, authorities, sections and readings.

create table if not exists public.jurisdictions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9-]{2,8}$'),
  name text not null,
  default_pack_version text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.jurisdiction_packs (
  id uuid primary key default gen_random_uuid(),
  jurisdiction_id uuid not null references public.jurisdictions (id) on delete cascade,
  version text not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'retired')),
  config jsonb not null default '{}'::jsonb,
  checksum text,
  created_at timestamptz not null default now(),
  unique (jurisdiction_id, version)
);

create unique index if not exists jurisdiction_packs_one_active
  on public.jurisdiction_packs (jurisdiction_id)
  where status = 'active';

create table if not exists public.authorities (
  id uuid primary key default gen_random_uuid(),
  jurisdiction_id uuid not null references public.jurisdictions (id) on delete restrict,
  pack_version text not null,
  scope public.authority_scope not null default 'domestic',
  source public.authority_source not null,
  kind public.authority_kind not null,
  title text not null,
  citation text not null,
  normalized_citation text not null,
  court_id text,
  court_name text,
  year integer check (year is null or (year between 1800 and 2200)),
  is_sample boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint authorities_sample_flag_check check (source <> 'sample' or is_sample = true)
);

create index if not exists authorities_jurisdiction_kind_idx
  on public.authorities (jurisdiction_id, kind);
create index if not exists authorities_normalized_citation_idx
  on public.authorities (normalized_citation);
create index if not exists authorities_title_fts_idx
  on public.authorities using gin (to_tsvector('english', title || ' ' || citation));

create table if not exists public.authority_sections (
  id uuid primary key default gen_random_uuid(),
  authority_id uuid not null references public.authorities (id) on delete cascade,
  jurisdiction_id uuid not null references public.jurisdictions (id) on delete restrict,
  section_number text not null,
  heading text,
  body text not null,
  embedding extensions.vector(1536),
  tsv tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (authority_id, section_number)
);

create index if not exists authority_sections_authority_idx
  on public.authority_sections (authority_id);
create index if not exists authority_sections_tsv_idx
  on public.authority_sections using gin (tsv);
create index if not exists authority_sections_embedding_idx
  on public.authority_sections using hnsw (embedding extensions.vector_cosine_ops);

create table if not exists public.matter_authorities (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  authority_id uuid not null references public.authorities (id) on delete restrict,
  section_id uuid references public.authority_sections (id) on delete set null,
  added_by uuid references public.users (id) on delete set null,
  note text,
  verification public.verification_status not null,
  created_at timestamptz not null default now(),
  constraint matter_authorities_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade,
  unique (matter_id, authority_id, section_id)
);

create index if not exists matter_authorities_matter_idx
  on public.matter_authorities (matter_id, created_at);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  jurisdiction_id uuid not null references public.jurisdictions (id) on delete restrict,
  title text not null,
  author text not null,
  kind public.reading_kind not null,
  year integer check (year is null or (year between 1800 and 2200)),
  publisher text,
  topics text[] not null default '{}',
  relevance_note text not null default '',
  source public.authority_source not null,
  is_sample boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint readings_sample_flag_check check (source <> 'sample' or is_sample = true)
);

create index if not exists readings_jurisdiction_idx on public.readings (jurisdiction_id);
create index if not exists readings_topics_idx on public.readings using gin (topics);
