-- =============================================================================
-- DUHAHE.ONLINE — Migration 00008
-- Supabase Storage buckets and access policies
-- =============================================================================
-- Destructive: NO
-- Re-runnable: YES
--
-- Bucket layout (path = "<auth_uid>/<object_path>"):
--   product-images/<seller_uid>/<product_id>/<file>   PUBLIC read
--   seller-logos/<seller_uid>/<file>                  PUBLIC read
--   avatars/<user_uid>/<file>                         PUBLIC read
--   kyc-documents/<user_uid>/<file>                   PRIVATE  (never public)
--
-- File TYPE and SIZE limits cannot be expressed in a storage policy. They are
-- enforced server-side by the upload middleware in
-- backend/src/middleware/upload.middleware.js (magic-byte sniffing + byte cap).
-- Never rely on the client-supplied Content-Type.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Buckets
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true,  5242880,  array['image/jpeg','image/png','image/webp','image/avif']),
  ('seller-logos',   'seller-logos',   true,  2097152,  array['image/jpeg','image/png','image/webp','image/svg+xml']),
  ('avatars',        'avatars',        true,  1048576,  array['image/jpeg','image/png','image/webp']),
  ('kyc-documents',  'kyc-documents',  false, 10485760, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update
  set public              = excluded.public,
      file_size_limit     = excluded.file_size_limit,
      allowed_mime_types  = excluded.allowed_mime_types;

-- -----------------------------------------------------------------------------
-- 2. Read policies
--    Public buckets: anonymous read is required so storefront images render
--    without a session. Private bucket: owner/admin only.
-- -----------------------------------------------------------------------------
drop policy if exists storage_public_read on storage.objects;
create policy storage_public_read on storage.objects
  for select to public
  using (
    bucket_id in ('product-images', 'seller-logos', 'avatars')
    or (bucket_id = 'kyc-documents'
        and (
          (storage.foldername(name))[1] = auth.uid()::text
          or public.is_admin()
        ))
  );

-- -----------------------------------------------------------------------------
-- 3. Write policies — a user may only write inside their own UID folder.
--    This is what stops one seller overwriting another seller's assets.
-- -----------------------------------------------------------------------------
drop policy if exists storage_insert_own_folder on storage.objects;
create policy storage_insert_own_folder on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('product-images', 'seller-logos', 'avatars', 'kyc-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists storage_update_own_folder on storage.objects;
create policy storage_update_own_folder on storage.objects
  for update to authenticated
  using (
    bucket_id in ('product-images', 'seller-logos', 'avatars', 'kyc-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('product-images', 'seller-logos', 'avatars', 'kyc-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists storage_delete_own_folder on storage.objects;
create policy storage_delete_own_folder on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('product-images', 'seller-logos', 'avatars', 'kyc-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- -----------------------------------------------------------------------------
-- 4. Administrator override (moderation / takedown)
-- -----------------------------------------------------------------------------
drop policy if exists storage_admin_all on storage.objects;
create policy storage_admin_all on storage.objects
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Service-role note
--    The backend holds the service-role key and bypasses RLS, so it can place
--    objects in any folder (e.g. moving a verified document to a sealed path).
--    That key must never be exposed to the browser bundle.
-- -----------------------------------------------------------------------------
