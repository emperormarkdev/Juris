-- Firms, members and invitations.

create table if not exists public.firms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,48}$'),
  plan public.firm_plan not null default 'trial',
  settings jsonb not null default '{}'::jsonb,
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  firm_id uuid references public.firms (id) on delete restrict,
  email text not null,
  full_name text not null default '',
  role public.user_role not null default 'pupil',
  status public.user_status not null default 'active',
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists users_email_lower_unique on public.users (lower(email));
create index if not exists users_firm_id_idx on public.users (firm_id);

create table if not exists public.firm_invites (
  id uuid primary key default gen_random_uuid(),
  firm_id uuid not null references public.firms (id) on delete cascade,
  email text not null,
  role public.user_role not null default 'pupil',
  token_hash text not null unique,
  invited_by uuid not null references public.users (id) on delete cascade,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists firm_invites_firm_idx on public.firm_invites (firm_id);
create unique index if not exists firm_invites_pending_email_unique
  on public.firm_invites (firm_id, lower(email))
  where accepted_at is null;
