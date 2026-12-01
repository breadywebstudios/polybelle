-- Hall timings: which sessions are offered and their times, set from Admin → Settings → Hall timings.
-- Session names stay Morning / Afternoon / Evening (bookings and clash checks use them); only the times
-- and on/off change. The default matches the timings used before this change, with Morning switched off.
alter table public.pb_settings
  add column if not exists sessions jsonb not null default
  '[{"id":"Morning","show":false,"from":"08:00","to":"12:00","time":"8:00 AM – 12:00 PM"},
    {"id":"Afternoon","show":true,"from":"13:00","to":"16:00","time":"1:00 PM – 4:00 PM"},
    {"id":"Evening","show":true,"from":"18:00","to":"","time":"6:00 PM onwards"}]'::jsonb;

-- read by the public website (anyone can see the timings; only admins can change them)
create or replace function public.pb_public_sessions()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select sessions
  from public.pb_settings
  where id = 1;
$$;

revoke all on function public.pb_public_sessions() from public;
grant execute on function public.pb_public_sessions() to anon, authenticated;
