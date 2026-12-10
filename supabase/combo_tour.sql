-- =====================================================================
-- Moviy Nomad — «Amirsoy + Toshkent kombo turi» (07.12.2026, asoschi). Run once in Supabase → SQL Editor. Safe to re-run.
-- Oddiy so'z bilan: Shymkentdan 2 kun / 1 kecha, har shanba. Narx 1 kishiga 250 $ (115 000 ₸), agent komissiyasi — 10 %.
--   1) Narxlar (admin → Narxlar → 7. Turlar): netto 166 $, brutto 250 $, agent komissiyasi 10 % — faqat shu tur uchun.
--      Boshqa turlarning komissiyasi o'zgarmaydi (12 %).
--   2) Guruh jo'nashlari (admin → Guruh turlari): har shanba, 12.12.2026 — 27.03.2027, 15 o'rin, 250 $.
-- =====================================================================
update public.price_config
   set data = data
     || jsonb_build_object('tourPrice', coalesce(data->'tourPrice', '{}'::jsonb) || '{"tash_amirsoy_2": {"netto": 166, "brutto": 250}}'::jsonb)
     || jsonb_build_object('tourComm',  coalesce(data->'tourComm',  '{}'::jsonb) || '{"tash_amirsoy_2": 10}'::jsonb)
 where id = 'costs';

update public.price_config
   set data = data
     || jsonb_build_object('tourPrice', coalesce(data->'tourPrice', '{}'::jsonb) || '{"tash_amirsoy_2": {"brutto": 250}}'::jsonb)
     || jsonb_build_object('tourComm',  coalesce(data->'tourComm',  '{}'::jsonb) || '{"tash_amirsoy_2": 10}'::jsonb)
 where id = 'public';

insert into public.group_departures (tour_id, start_date, capacity, price_pp, single_supp, guides, guide_lang, status, published, group_kind, vehicle, note)
select 'tash_amirsoy_2', d::date, 15, 250, null, 1, 'Russian', 'open', true, 'small', 'minibus', 'Shymkent Plaza, 05:30'
  from generate_series('2026-12-12'::date, '2027-03-27'::date, interval '7 days') d
 where not exists (select 1 from public.group_departures g where g.tour_id = 'tash_amirsoy_2' and g.start_date = d::date);

select (select data->'tourComm'->'tash_amirsoy_2' from public.price_config where id = 'public') as comm,
       (select data->'tourPrice'->'tash_amirsoy_2' from public.price_config where id = 'public') as price,
       (select count(*) from public.group_departures where tour_id = 'tash_amirsoy_2') as departures;
