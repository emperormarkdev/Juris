-- Matters, uploaded documents and extracted chunks.

create table if not exists public.matters (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 240),
  client_name text not null default '',
  client_reference text,
  matter_type public.matter_type not null,
  status public.matter_status not null default 'draft',
  jurisdiction_id uuid not null,
  state_code text not null,
  side public.matter_side not null,
  criminal_law_regime public.criminal_law_regime not null default 'not_applicable',
  court_id text,
  court_name text,
  suit_number text,
  brief_summary text,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint matters_firm_id_id_unique unique (firm_id, id),
  constraint matters_criminal_regime_check check (
    matter_type <> 'criminal'
    or status = 'draft'
    or criminal_law_regime <> 'not_applicable'
  )
);

create index if not exists matters_firm_updated_idx on public.matters (firm_id, updated_at desc);
create index if not exists matters_jurisdiction_idx on public.matters (jurisdiction_id);
create index if not exists matters_status_idx on public.matters (firm_id, status);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  uploaded_by uuid references public.users (id) on delete set null,
  name text not null,
  storage_path text not null unique,
  mime_type text not null,
  byte_size bigint not null check (byte_size >= 0),
  sha256 text,
  doc_type text not null default 'other'
    check (doc_type in ('brief', 'pleading', 'evidence', 'correspondence', 'other')),
  status public.document_status not null default 'uploading',
  extraction_error text,
  page_count integer check (page_count is null or page_count >= 0),
  extracted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documents_firm_id_id_unique unique (firm_id, id),
  constraint documents_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade
);

create index if not exists documents_matter_idx on public.documents (matter_id, created_at);
create index if not exists documents_firm_status_idx on public.documents (firm_id, status);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  matter_id uuid not null,
  document_id uuid not null,
  chunk_index integer not null check (chunk_index >= 0),
  page_number integer check (page_number is null or page_number >= 1),
  content text not null,
  char_start integer check (char_start is null or char_start >= 0),
  char_end integer check (char_end is null or char_end >= 0),
  embedding extensions.vector(1536),
  tsv tsvector,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint document_chunks_document_fk foreign key (firm_id, document_id)
    references public.documents (firm_id, id) on delete cascade,
  constraint document_chunks_matter_fk foreign key (firm_id, matter_id)
    references public.matters (firm_id, id) on delete cascade,
  unique (document_id, chunk_index)
);

create index if not exists document_chunks_matter_idx on public.document_chunks (matter_id);
create index if not exists document_chunks_tsv_idx on public.document_chunks using gin (tsv);
create index if not exists document_chunks_embedding_idx
  on public.document_chunks using hnsw (embedding extensions.vector_cosine_ops);
