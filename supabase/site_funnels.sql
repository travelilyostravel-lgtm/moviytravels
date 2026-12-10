-- 06.12.2026 (founder): where do travellers (B2C) and partners leave the site — which page, which section, which stage, how many.
-- The site sends (assets/js/visitor.js):
--   event 'step'  detail '<funnel>:<stage>'  once per browser session —  b2c: visit, tour, program, price, form, fill, sent, contact
--                                                                       p:   page, open, fill, photos, submit, sent, tgbot, contact
--   event 'leave' detail 'sec=<section>|d=<scroll %>|t=<seconds>|st=<funnel>:<last stage>|f=<last form field>'  when a page is hidden.
-- A 'leave' counts as a real exit only when the same visitor does nothing else on the site for 30 minutes after it
-- (switching tabs and coming back is not an exit). Robots and our own staff are not counted.
-- Run once in Supabase → SQL Editor. Safe to run again.

create index if not exists site_events_event_time on public.site_events (event, created_at);

create or replace function public.site_funnels(p_days int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t0 timestamptz; res jsonb;
begin
  if not (public.is_admin() or public.is_manager()) then return null; end if;
  t0 := now() - (greatest(1, least(coalesce(p_days, 30), 365)) || ' days')::interval;
  with ev as (
    select e.visitor_id, e.event, e.detail, e.page, e.created_at
      from public.site_events e join public.site_real_visitors v on v.id = e.visitor_id
     where e.created_at >= t0),
  st as (select split_part(detail, ':', 1) as f, split_part(detail, ':', 2) as k, count(distinct visitor_id) as c
           from ev where event = 'step' group by 1, 2),
  lv as (   -- real exits: no other action by the visitor within 30 minutes after this 'leave'
    select l.visitor_id, l.page, l.created_at,
           coalesce(nullif(substring(l.detail from 'sec=([^|]*)'), ''), 'top') as sec,
           nullif(substring(l.detail from '\|d=(\d+)'), '')::int as depth,
           nullif(substring(l.detail from '\|t=(\d+)'), '')::int as secs,
           coalesce(nullif(substring(l.detail from '\|st=([a-z0-9]+:[a-z]*)'), ''), '') as stage,
           nullif(substring(l.detail from '\|f=(.*)$'), '') as field
      from ev l
     where l.event = 'leave'
       and not exists (select 1 from ev x where x.visitor_id = l.visitor_id and x.event <> 'leave'
                         and x.created_at > l.created_at and x.created_at < l.created_at + interval '30 minutes')
       and not exists (select 1 from ev y where y.visitor_id = l.visitor_id and y.event = 'leave'
                         and y.created_at > l.created_at and y.created_at < l.created_at + interval '30 minutes')),
  lvp as (select *, regexp_replace(regexp_replace(page, '[?#].*$', ''), '/index\.html$', '/') as pg from lv)
  select jsonb_build_object(
    'days', greatest(1, least(coalesce(p_days, 30), 365)),
    'steps', (select coalesce(jsonb_object_agg(f || ':' || k, c), '{}'::jsonb) from st),
    'exits', (select count(*) from lv),
    'exit_pages', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select pg as page, count(*) c, round(avg(secs)) as secs, round(avg(depth)) as depth from lvp group by 1 order by 2 desc limit 15) x),
    'exit_sections', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select pg as page, sec, count(*) c, round(avg(secs)) as secs, round(avg(depth)) as depth from lvp group by 1, 2 order by 3 desc limit 25) x),
    'exit_stages', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select stage, count(*) c from lv where stage <> '' group by 1 order by 2 desc) x),
    'exit_fields', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select field, count(*) c from lv where sec = 'ariza' and field is not null group by 1 order by 2 desc limit 15) x),
    'form_fields', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select pg as page, field, count(*) c from lvp where sec <> 'ariza' and field is not null group by 1, 2 order by 3 desc limit 15) x),
    'quick', (select count(*) from lv where coalesce(secs, 0) < 10)
  ) into res;
  return res;
end $$;
revoke all on function public.site_funnels(int) from public, anon;
grant execute on function public.site_funnels(int) to authenticated;

select 'ok' as result;
