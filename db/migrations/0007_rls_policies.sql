-- Deny by default, then open firm-scoped access. Writes to membership and firm
-- metadata go through SECURITY DEFINER RPCs rather than client UPDATE policies.

alter table public.firms enable row level security;
alter table public.users enable row level security;
alter table public.firm_invites enable row level security;
alter table public.matters enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.jurisdictions enable row level security;
alter table public.jurisdiction_packs enable row level security;
alter table public.authorities enable row level security;
alter table public.authority_sections enable row level security;
alter table public.matter_authorities enable row level security;
alter table public.readings enable row level security;
alter table public.snapshots enable row level security;
alter table public.strategies enable row level security;
alter table public.notes enable row level security;
alter table public.deadlines enable row level security;
alter table public.drafts enable row level security;
alter table public.draft_versions enable row level security;
alter table public.ai_generations enable row level security;
alter table public.usage_counters enable row level security;

-- ---------------------------------------------------------------------------
-- Reference data: readable by any signed-in user, writable only by service role.
-- ---------------------------------------------------------------------------
drop policy if exists jurisdictions_read on public.jurisdictions;
create policy jurisdictions_read on public.jurisdictions
  for select to authenticated using (is_active);

drop policy if exists jurisdiction_packs_read on public.jurisdiction_packs;
create policy jurisdiction_packs_read on public.jurisdiction_packs
  for select to authenticated using (status <> 'retired');

drop policy if exists authorities_read on public.authorities;
create policy authorities_read on public.authorities
  for select to authenticated using (true);

drop policy if exists authority_sections_read on public.authority_sections;
create policy authority_sections_read on public.authority_sections
  for select to authenticated using (true);

drop policy if exists readings_read on public.readings;
create policy readings_read on public.readings
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Firm and membership
-- ---------------------------------------------------------------------------
drop policy if exists firms_select on public.firms;
create policy firms_select on public.firms
  for select to authenticated
  using (id = (select public.current_firm_id()));

drop policy if exists users_select on public.users;
create policy users_select on public.users
  for select to authenticated
  using (id = auth.uid() or firm_id = (select public.current_firm_id()));

drop policy if exists firm_invites_owner_select on public.firm_invites;
create policy firm_invites_owner_select on public.firm_invites
  for select to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and public.is_owner()
  );

-- Invitations are created by trusted server code in a later phase. No client
-- insert/update policy is provided in Phase 1.

-- ---------------------------------------------------------------------------
-- Matters and documents
-- ---------------------------------------------------------------------------
drop policy if exists matters_select on public.matters;
create policy matters_select on public.matters
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists matters_insert on public.matters;
create policy matters_insert on public.matters
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
    and created_by = auth.uid()
  );

drop policy if exists matters_update on public.matters;
create policy matters_update on public.matters
  for update to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  )
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists matters_delete on public.matters;
create policy matters_delete on public.matters
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and public.is_owner()
  );

drop policy if exists documents_select on public.documents;
create policy documents_select on public.documents
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists documents_insert on public.documents;
create policy documents_insert on public.documents
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
    and uploaded_by = auth.uid()
  );

drop policy if exists documents_update on public.documents;
create policy documents_update on public.documents
  for update to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  )
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists documents_delete on public.documents;
create policy documents_delete on public.documents
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists document_chunks_select on public.document_chunks;
create policy document_chunks_select on public.document_chunks
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

-- Chunk writes are performed by the extraction service role, never the client.

-- ---------------------------------------------------------------------------
-- Authorities attached to a matter
-- ---------------------------------------------------------------------------
drop policy if exists matter_authorities_select on public.matter_authorities;
create policy matter_authorities_select on public.matter_authorities
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists matter_authorities_insert on public.matter_authorities;
create policy matter_authorities_insert on public.matter_authorities
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and added_by = auth.uid()
  );

drop policy if exists matter_authorities_update on public.matter_authorities;
create policy matter_authorities_update on public.matter_authorities
  for update to authenticated
  using (firm_id = (select public.current_firm_id()))
  with check (firm_id = (select public.current_firm_id()));

drop policy if exists matter_authorities_delete on public.matter_authorities;
create policy matter_authorities_delete on public.matter_authorities
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (added_by = auth.uid() or (select public.current_user_role()) in ('owner', 'lawyer'))
  );

-- ---------------------------------------------------------------------------
-- Snapshot and strategy
-- ---------------------------------------------------------------------------
drop policy if exists snapshots_select on public.snapshots;
create policy snapshots_select on public.snapshots
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists snapshots_write on public.snapshots;
create policy snapshots_write on public.snapshots
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
    and created_by = auth.uid()
  );

drop policy if exists snapshots_update on public.snapshots;
create policy snapshots_update on public.snapshots
  for update to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  )
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists snapshots_delete on public.snapshots;
create policy snapshots_delete on public.snapshots
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and public.is_owner()
  );

drop policy if exists strategies_select on public.strategies;
create policy strategies_select on public.strategies
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists strategies_insert on public.strategies;
create policy strategies_insert on public.strategies
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
    and created_by = auth.uid()
  );

drop policy if exists strategies_update on public.strategies;
create policy strategies_update on public.strategies
  for update to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  )
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists strategies_delete on public.strategies;
create policy strategies_delete on public.strategies
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and public.is_owner()
  );

-- ---------------------------------------------------------------------------
-- Notes, deadlines, drafts
-- ---------------------------------------------------------------------------
drop policy if exists notes_select on public.notes;
create policy notes_select on public.notes
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists notes_insert on public.notes;
create policy notes_insert on public.notes
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and author_id = auth.uid()
  );

drop policy if exists notes_update on public.notes;
create policy notes_update on public.notes
  for update to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (author_id = auth.uid() or public.is_owner())
  )
  with check (
    firm_id = (select public.current_firm_id())
    and (author_id = auth.uid() or public.is_owner())
  );

drop policy if exists notes_delete on public.notes;
create policy notes_delete on public.notes
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (author_id = auth.uid() or public.is_owner())
  );

drop policy if exists deadlines_select on public.deadlines;
create policy deadlines_select on public.deadlines
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists deadlines_insert on public.deadlines;
create policy deadlines_insert on public.deadlines
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
    and created_by = auth.uid()
  );

drop policy if exists deadlines_update on public.deadlines;
create policy deadlines_update on public.deadlines
  for update to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  )
  with check (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists deadlines_delete on public.deadlines;
create policy deadlines_delete on public.deadlines
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (select public.current_user_role()) in ('owner', 'lawyer')
  );

drop policy if exists drafts_select on public.drafts;
create policy drafts_select on public.drafts
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists drafts_insert on public.drafts;
create policy drafts_insert on public.drafts
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and created_by = auth.uid()
  );

drop policy if exists drafts_update on public.drafts;
create policy drafts_update on public.drafts
  for update to authenticated
  using (firm_id = (select public.current_firm_id()))
  with check (firm_id = (select public.current_firm_id()));

drop policy if exists drafts_delete on public.drafts;
create policy drafts_delete on public.drafts
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (created_by = auth.uid() or (select public.current_user_role()) in ('owner', 'lawyer'))
  );

drop policy if exists draft_versions_select on public.draft_versions;
create policy draft_versions_select on public.draft_versions
  for select to authenticated
  using (firm_id = (select public.current_firm_id()));

drop policy if exists draft_versions_insert on public.draft_versions;
create policy draft_versions_insert on public.draft_versions
  for insert to authenticated
  with check (
    firm_id = (select public.current_firm_id())
    and created_by = auth.uid()
    and exists (
      select 1 from public.drafts d
      where d.id = draft_id and d.firm_id = (select public.current_firm_id())
    )
  );

drop policy if exists draft_versions_delete on public.draft_versions;
create policy draft_versions_delete on public.draft_versions
  for delete to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and public.is_owner()
  );

-- ---------------------------------------------------------------------------
-- Audit and usage
-- ---------------------------------------------------------------------------
drop policy if exists ai_generations_select on public.ai_generations;
create policy ai_generations_select on public.ai_generations
  for select to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and (user_id = auth.uid() or public.is_owner())
  );

drop policy if exists usage_counters_owner_select on public.usage_counters;
create policy usage_counters_owner_select on public.usage_counters
  for select to authenticated
  using (
    firm_id = (select public.current_firm_id())
    and public.is_owner()
  );

-- ---------------------------------------------------------------------------
-- Table privileges. RLS remains the gate for every row.
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select on public.jurisdictions, public.jurisdiction_packs, public.authorities,
  public.authority_sections, public.readings to authenticated;
grant select on public.firms, public.users, public.firm_invites to authenticated;
grant select, insert, update, delete on public.matters, public.documents,
  public.matter_authorities, public.snapshots, public.strategies, public.notes,
  public.deadlines, public.drafts to authenticated;
grant select, insert on public.document_chunks, public.draft_versions to authenticated;
grant delete on public.draft_versions to authenticated;
grant select on public.ai_generations, public.usage_counters to authenticated;
