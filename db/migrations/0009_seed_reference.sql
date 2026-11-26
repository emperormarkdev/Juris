-- Reference seed only. No case law, statutory text or reading-list entries.
-- Pack configuration in /packs/ng is the source of truth in Phase 1; this row
-- records the jurisdiction and active pack version for matters.

insert into public.jurisdictions (id, code, name, default_pack_version)
values (
  '00000000-0000-4000-8000-000000000001',
  'ng',
  'Nigeria',
  '1.0.0-draft'
)
on conflict (code) do update
set name = excluded.name,
    default_pack_version = excluded.default_pack_version,
    is_active = true;

insert into public.jurisdiction_packs (id, jurisdiction_id, version, status, config)
select
  '00000000-0000-4000-8000-000000000002',
  j.id,
  '1.0.0-draft',
  'active',
  '{"source":"config","sample":true,"containsCaseLaw":false,"containsStatutoryText":false}'::jsonb
from public.jurisdictions j
where j.code = 'ng'
on conflict (jurisdiction_id, version) do update
set status = excluded.status,
    config = excluded.config;

alter table public.matters
  drop constraint if exists matters_jurisdiction_fk;

alter table public.matters
  add constraint matters_jurisdiction_fk
  foreign key (jurisdiction_id) references public.jurisdictions (id) on delete restrict;
