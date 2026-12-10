-- 10.12.2026 (founder): who clicked WhatsApp / Telegram / e-mail / phone / Instagram on the site,
-- and where they came from (ad campaign, source, country) and from which page.
-- The site sends (assets/js/visitor.js): event 'contact', detail = channel (WhatsApp, Telegram, E-mail, Phone, Instagram).
-- The campaign / source / country come from the visitor's latest 'visit' event before the click.
-- Robots and our own staff are not counted (site_real_visitors). Read-only. Run once in Supabase → SQL Editor. Safe to run again.

create or replace function public.site_contacts(p_days int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare t0 timestamptz; res jsonb;
begin
  if not (public.is_admin() or public.is_manager()) then return null; end if;
  t0 := now() - (greatest(1, least(coalesce(p_days, 30), 365)) || ' days')::interval;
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
     where e.event = 'contact' and e.created_at >= t0)
  select jsonb_build_object(
    'days', greatest(1, least(coalesce(p_days, 30), 365)),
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
revoke all on function public.site_contacts(int) from public, anon;
grant execute on function public.site_contacts(int) to authenticated;

select 'ok' as result;
