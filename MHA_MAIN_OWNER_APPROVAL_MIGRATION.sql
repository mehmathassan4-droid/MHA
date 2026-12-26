-- MHA Main Owner / Additional Owner access migration
-- Run this ONCE in the SAME Supabase project used by MHA.
-- This migration preserves existing app records, products, stores, orders,
-- invoices, stock, payments, Auth users, and the Main Owner password.
-- Main Owner: mehmathassan4@gmail.com

-- Extend the existing self-request policies to allow an Additional Owner role.
drop policy if exists "MHA users create own pending profile" on public.mha_documents;
create policy "MHA users create own pending profile" on public.mha_documents
for insert to authenticated
with check (
  collection='profiles'
  and id=auth.uid()::text
  and coalesce(data->>'status','pending')='pending'
  and coalesce(data->>'requestedRole','booker') in ('booker','admin','owner')
);

drop policy if exists "MHA user updates own pending profile" on public.mha_documents;
create policy "MHA user updates own pending profile" on public.mha_documents
for update to authenticated
using (
  collection='profiles'
  and id=auth.uid()::text
  and coalesce(data->>'status','pending')='pending'
)
with check (
  collection='profiles'
  and id=auth.uid()::text
  and coalesce(data->>'status','pending')='pending'
  and coalesce(data->>'requestedRole','booker') in ('booker','admin','owner')
);

-- Approved Admin and Additional Owner accounts receive operational admin
-- access only. Existing policies deliberately exclude profiles from admin
-- updates/deletes. The exact Main Owner email retains the separate full-access
-- policy and remains the only account allowed to approve/disable users.
create or replace function public.mha_is_admin(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.mha_documents p
    where p.collection='profiles'
      and p.id=p_uid::text
      and p.data->>'status'='approved'
      and p.data->>'role' in ('admin','owner')
  );
$$;
grant execute on function public.mha_is_admin(uuid) to authenticated;

-- Replace the old 3-argument request RPC with a version that also accepts
-- the person's name. It verifies the Auth user/email pair and never accepts
-- the Main Owner address as a normal access request.
drop function if exists public.mha_create_profile_request(uuid,text,text);
drop function if exists public.mha_create_profile_request(uuid,text,text,text);
create or replace function public.mha_create_profile_request(
  p_user_id uuid,
  p_email text,
  p_requested_role text default 'booker',
  p_display_name text default null
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_status text;
  v_name text;
begin
  if lower(coalesce(p_email,''))='mehmathassan4@gmail.com' then
    raise exception 'The Main Owner Admin must use the existing password sign-in.';
  end if;

  if p_requested_role not in ('booker','admin','owner') then
    raise exception 'Invalid requested role';
  end if;

  if not exists (
    select 1
    from auth.users u
    where u.id=p_user_id and lower(u.email)=lower(p_email)
  ) then
    raise exception 'Auth account was not found for this email';
  end if;

  select data->>'status'
    into v_status
  from public.mha_documents
  where collection='profiles' and id=p_user_id::text;

  if v_status='approved' then
    raise exception 'This account is already approved. Use Send Email Login Link.';
  end if;
  if v_status='pending' then
    raise exception 'An access request for this email is already waiting for approval.';
  end if;

  select coalesce(
    nullif(trim(p_display_name),''),
    nullif(trim(u.raw_user_meta_data->>'display_name'),''),
    split_part(lower(p_email),'@',1)
  )
  into v_name
  from auth.users u
  where u.id=p_user_id;

  insert into public.mha_documents(collection,id,data,updated_at)
  values (
    'profiles',
    p_user_id::text,
    jsonb_build_object(
      'role','booker',
      'requestedRole',p_requested_role,
      'status','pending',
      'email',lower(p_email),
      'displayName',v_name,
      'loginMethod','email_link',
      'createdAt',now()
    ),
    now()
  )
  on conflict (collection,id) do update
    set data=excluded.data, updated_at=now()
    where public.mha_documents.data->>'status' in ('disabled','rejected');
end;
$$;
grant execute on function public.mha_create_profile_request(uuid,text,text,text)
  to anon, authenticated;

-- No service_role key is used in the browser.
-- No existing data is deleted or reset by this migration.
