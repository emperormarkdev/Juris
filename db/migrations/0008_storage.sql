-- Private storage for client documents. Object path convention:
--   {firm_id}/{matter_id}/{document_id}/{filename}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'matter-documents',
  'matter-documents',
  false,
  52428800,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/tiff'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists matter_documents_select on storage.objects;
create policy matter_documents_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'matter-documents'
    and (storage.foldername(name))[1] = (select public.current_firm_id())::text
  );

drop policy if exists matter_documents_insert on storage.objects;
create policy matter_documents_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'matter-documents'
    and (storage.foldername(name))[1] = (select public.current_firm_id())::text
  );

drop policy if exists matter_documents_update on storage.objects;
create policy matter_documents_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'matter-documents'
    and (storage.foldername(name))[1] = (select public.current_firm_id())::text
  )
  with check (
    bucket_id = 'matter-documents'
    and (storage.foldername(name))[1] = (select public.current_firm_id())::text
  );

drop policy if exists matter_documents_delete on storage.objects;
create policy matter_documents_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'matter-documents'
    and (storage.foldername(name))[1] = (select public.current_firm_id())::text
  );
