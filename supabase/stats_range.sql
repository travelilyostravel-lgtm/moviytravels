-- 10.12.2026 (founder): every statistics block in the admin portal can be shown for one chosen day or a "from — to" range.
-- New read-only functions next to the old ones (the old ones stay as they are): site_analytics_range, site_contacts_range, site_funnels_range.
-- Days are counted in Tashkent time. Run once in Supabase → SQL Editor. Safe to run again.

create or replace function public.site_analytics_range(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare unit text; t0 timestamptz; t1 timestamptz; d0 date; d1 date; res jsonb;
begin
  if not (public.is_admin() or public.is_manager()) then return null; end if;
  d0 := least(coalesce(p_from, current_date), coalesce(p_to, current_date)); d1 := greatest(coalesce(p_from, current_date), coalesce(p_to, current_date));
  if d1 - d0 > 3700 then d0 := d1 - 3700; end if;
  unit := case when d1 - d0 <= 62 then 'day' when d1 - d0 <= 400 then 'week' else 'month' end;
  t0 := d0::timestamp at time zone 'Asia/Tashkent';
  t1 := (d1 + 1)::timestamp at time zone 'Asia/Tashkent';
  with ev as (
    select e.visitor_id, e.event, e.page, e.src, e.country, e.campaign, (e.created_at at time zone 'Asia/Tashkent') as t
      from public.site_events e join public.site_real_visitors v on v.id = e.visitor_id
     where e.created_at >= t0 and e.created_at < t1 and e.event in ('visit', 'page')),
  vis as (select * from ev where event = 'visit'),
  b as (select generate_series(date_trunc(unit, d0::timestamp), date_trunc(unit, d1::timestamp), ('1 ' || unit)::interval) as k),
  s as (
    select b.k,
           (select count(distinct visitor_id) from ev where date_trunc(unit, ev.t) = b.k) as visitors,
           (select count(*) from ev where date_trunc(unit, ev.t) = b.k) as views,
           (select count(*) from vis where date_trunc(unit, vis.t) = b.k) as visits,
           (select count(*) from public.site_real_visitors v where date_trunc(unit, v.first_seen at time zone 'Asia/Tashkent') = b.k) as new_visitors
      from b)
  select jsonb_build_object(
    'unit', unit, 'from', d0, 'to', d1,
    'series', (select jsonb_agg(jsonb_build_object('k', to_char(k, case unit when 'day' then 'DD.MM' when 'week' then 'DD.MM' when 'month' then 'MM.YYYY' else 'YYYY' end),
                                                  'v', visitors, 'p', views, 's', visits, 'n', new_visitors) order by k) from s),
    'visitors', (select count(distinct visitor_id) from ev),
    'visits', (select count(*) from vis),
    'views', (select count(*) from ev),
    'new', (select count(*) from public.site_real_visitors where first_seen >= t0 and first_seen < t1),
    'total', (select count(*) from public.site_real_visitors),
    'total_visits', (select coalesce(sum(visits), 0) from public.site_real_visitors),
    'online', (select count(*) from public.site_real_visitors where last_seen >= now() - interval '3 minutes'),
    'pages', (select jsonb_agg(x) from (select regexp_replace(page, '[?#].*$', '') as page, count(*) c from ev group by 1 order by 2 desc limit 10) x),
    'langs', (select jsonb_agg(x) from (select coalesce(v.lang, '?') as lang, count(*) c from public.site_real_visitors v
                                         where v.last_seen >= t0 and v.first_seen < t1 group by 1 order by 2 desc limit 10) x),
    'countries', (select jsonb_agg(x) from (select coalesce(country, '?') as cc, count(*) c, count(distinct visitor_id) u from vis group by 1 order by 2 desc limit 40) x),
    'sources', (select jsonb_agg(x) from (select case when src like 'site:%' then 'sites' when src like 'utm:%' then src else coalesce(src, 'old') end as src,
                                                 count(*) c, count(distinct visitor_id) u from vis group by 1 order by 2 desc) x),
    'sites', (select jsonb_agg(x) from (select substr(src, 6) as site, count(*) c from vis where src like 'site:%' group by 1 order by 2 desc limit 15) x),
    'campaigns', (select jsonb_agg(x) from (select campaign, count(*) c from vis where campaign is not null group by 1 order by 2 desc limit 15) x),
    'refs', (select jsonb_agg(x) from (select coalesce(nullif(regexp_replace(coalesce(v.referrer, ''), '^https?://(www\.)?([^/]+).*$', '\2'), ''), '(to''g''ridan-to''g''ri)') as ref, count(*) c
                                        from public.site_real_visitors v where v.first_seen >= t0 and v.first_seen < t1 group by 1 order by 2 desc limit 10) x),
    'devices', (select jsonb_build_object('mobile', count(*) filter (where device ~* '(mobile|android|iphone|ipad)'), 'desktop', count(*) filter (where not device ~* '(mobile|android|iphone|ipad)'))
                  from public.site_real_visitors v where v.last_seen >= t0 and v.first_seen < t1)
  ) into res;
  return res;
end $$;
grant execute on function public.site_analytics_range(date, date) to authenticated;

create or replace function public.site_contacts_range(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t0 timestamptz; t1 timestamptz; d0 date; d1 date; res jsonb;
begin
  if not (public.is_admin() or public.is_manager()) then return null; end if;
  d0 := least(coalesce(p_from, current_date), coalesce(p_to, current_date)); d1 := greatest(coalesce(p_from, current_date), coalesce(p_to, current_date));
  t0 := d0::timestamp at time zone 'Asia/Tashkent'; t1 := (d1 + 1)::timestamp at time zone 'Asia/Tashkent';
  with c as (
    select e.visitor_id, e.created_at,
           coalesce(nullif(split_part(e.detail, '|', 1), ''), '?') as ch,
           regexp_replace(regexp_replace(coalesce(e.page, ''), '[?#].*$', ''), '/index\.html$', '/') as pg,
           vv.campaign, vv.src, vv.country
      from public.site_events e
      join public.site_real_visitors r on r.id = e.visitor_id
      left join lateral (
        select v.campaign, v.src, v.country from public.site_events v
         where v.visitor_id = e.visitor_id and v.event = 'visit' and v.created_at <= e.created_at
         order by v.created_at desc limit 1) vv on true
     where e.event = 'contact' and e.created_at >= t0 and e.created_at < t1)
  select jsonb_build_object(
    'days', d1 - d0 + 1, 'from', d0, 'to', d1,
    'total', (select count(*) from c),
    'people', (select count(distinct visitor_id) from c),
    'by_channel', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select ch, count(*) c, count(distinct visitor_id) p from c group by 1 order by 2 desc) x),
    'by_campaign', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select coalesce(nullif(campaign, ''), '') as camp, ch, count(*) c, count(distinct visitor_id) p from c group by 1, 2 order by 3 desc limit 40) x),
    'by_source', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select coalesce(nullif(src, ''), '') as src, count(*) c, count(distinct visitor_id) p from c group by 1 order by 2 desc limit 20) x),
    'by_page', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select pg as page, count(*) c from c group by 1 order by 2 desc limit 15) x),
    'by_country', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select coalesce(nullif(country, ''), '') as cc, count(*) c from c group by 1 order by 2 desc limit 15) x),
    'recent', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select created_at as t, ch, pg as page, coalesce(campaign, '') as camp, coalesce(src, '') as src, coalesce(country, '') as cc
          from c order by created_at desc limit 25) x)
  ) into res;
  return res;
end $$;
revoke all on function public.site_contacts_range(date, date) from public, anon;
grant execute on function public.site_contacts_range(date, date) to authenticated;

create or replace function public.site_funnels_range(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t0 timestamptz; t1 timestamptz; d0 date; d1 date; res jsonb;
begin
  if not (public.is_admin() or public.is_manager()) then return null; end if;
  d0 := least(coalesce(p_from, current_date), coalesce(p_to, current_date)); d1 := greatest(coalesce(p_from, current_date), coalesce(p_to, current_date));
  t0 := d0::timestamp at time zone 'Asia/Tashkent'; t1 := (d1 + 1)::timestamp at time zone 'Asia/Tashkent';
  with ev as (
    select e.visitor_id, e.event, e.detail, e.page, e.created_at
      from public.site_events e join public.site_real_visitors v on v.id = e.visitor_id
     where e.created_at >= t0 and e.created_at < t1),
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
    'days', d1 - d0 + 1, 'from', d0, 'to', d1,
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
revoke all on function public.site_funnels_range(date, date) from public, anon;
grant execute on function public.site_funnels_range(date, date) to authenticated;

select 'ok' as result;
