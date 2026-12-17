-- MHA Product Image Storage setup (run once in the SAME Supabase project used by MHA)
-- Supabase Dashboard > SQL Editor > New query > paste and Run.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mha-product-images', 'mha-product-images', true, 4194304,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 4194304,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "MHA product images public read" on storage.objects;
create policy "MHA product images public read" on storage.objects
for select using (bucket_id = 'mha-product-images');

drop policy if exists "MHA authenticated upload product images" on storage.objects;
create policy "MHA authenticated upload product images" on storage.objects
for insert to authenticated with check (bucket_id = 'mha-product-images');

drop policy if exists "MHA authenticated update product images" on storage.objects;
create policy "MHA authenticated update product images" on storage.objects
for update to authenticated using (bucket_id = 'mha-product-images')
with check (bucket_id = 'mha-product-images');

drop policy if exists "MHA authenticated delete product images" on storage.objects;
create policy "MHA authenticated delete product images" on storage.objects
for delete to authenticated using (bucket_id = 'mha-product-images');
