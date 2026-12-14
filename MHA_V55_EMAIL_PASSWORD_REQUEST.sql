-- MHA Version 55 migration: name-only Email/Password access requests.
-- Does not delete existing profiles, app data, or Auth users. Run once in Supabase SQL Editor.
drop function if exists public.mha_create_profile_request(uuid,text,text,text,text);
create or replace function public.mha_create_profile_request(
  p_user_id uuid,
  p_email text,
  p_requested_role text default 'booker'
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if p_requested_role not in ('booker','admin') then
    raise exception 'Invalid requested role';
  end if;
  if not exists (select 1 from auth.users u where u.id=p_user_id and lower(u.email)=lower(p_email)) then
    raise exception 'Auth account was not found for this email';
  end if;
  insert into public.mha_documents(collection,id,data,updated_at)
  values ('profiles',p_user_id::text,jsonb_build_object(
    'role','booker','requestedRole',p_requested_role,'status','pending',
    'email',lower(p_email),
    'displayName',coalesce(nullif(trim((select u.raw_user_meta_data->>'display_name' from auth.users u where u.id=p_user_id)),''),split_part(lower(p_email),'@',1)),
    'createdAt',now()
  ),now())
  on conflict (collection,id) do update set data=excluded.data,updated_at=now()
  where public.mha_documents.data->>'status'='pending';
end;
$$;
grant execute on function public.mha_create_profile_request(uuid,text,text) to anon, authenticated;
