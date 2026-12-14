-- supabase/push_notifications.sql — Phone / tablet push notifications for the iOS & Android app.
-- Run once in the Supabase SQL Editor (safe to run again). Then deploy supabase/functions/send-push.

create table if not exists public.kms_push_devices (
  token text primary key,                 -- APNs device token (iOS) or FCM token (Android)
  platform text not null default 'ios',   -- 'ios' | 'android'
  user_id text not null,                  -- kms_users.id of whoever last signed in on the device
  user_name text default '',
  updated_at timestamptz default now()
);
create index if not exists kms_push_devices_user_idx on public.kms_push_devices (user_id);

-- No direct client access: tokens are written through the RPC below and read only by the
-- send-push Edge Function (which uses the service-role key).
alter table public.kms_push_devices enable row level security;
revoke all on public.kms_push_devices from anon, authenticated;

create or replace function public.kms_register_push_device(
  p_token text, p_platform text, p_user_id text, p_user_name text default ''
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(length(p_token), 0) < 20 or length(p_token) > 400 then
    return jsonb_build_object('ok', false, 'error', 'bad_token');
  end if;
  if p_platform not in ('ios', 'android') then
    return jsonb_build_object('ok', false, 'error', 'bad_platform');
  end if;
  if not exists (select 1 from public.kms_users where id = p_user_id and coalesce(active, true)) then
    return jsonb_build_object('ok', false, 'error', 'unknown_user');
  end if;
  insert into public.kms_push_devices (token, platform, user_id, user_name, updated_at)
  values (p_token, p_platform, p_user_id, left(coalesce(p_user_name, ''), 120), now())
  on conflict (token) do update
    set platform = excluded.platform, user_id = excluded.user_id,
        user_name = excluded.user_name, updated_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.kms_register_push_device(text, text, text, text) to anon, authenticated;
