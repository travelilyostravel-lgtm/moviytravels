-- 06.12.2026 (founder): transport registration made easy for ordinary local drivers.
-- The card check (admin «Talablar tekshiruvi», the 3-working-day deadline and the hourly auto-removal) asks a driver only for:
--   main photo · 2 car photos (card photos + photos of his vehicles together) · photo of the driving licence.
-- No longer required from drivers: photos with travellers, licence number, birth year, Telegram username (phone is enough),
-- home district / address (the city is enough). Guides, hotels and other partners keep their rules.
-- Run once in Supabase → SQL Editor. Safe to run again.

create or replace function public.partner_missing(pid uuid) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare p jsonb; pend jsonb; k text; need_pub int; need_trip int; m text[] := '{}';
        photos jsonb; docs jsonb; npub int; ntrip int; nlic int; ln text;
begin
  select to_jsonb(x) into p from public.partners x where id = pid;
  if p is null then return null; end if;
  -- the newest change the partner sent and we have not decided yet counts as already done
  select data into pend from public.partner_changes where partner_id = pid and status = 'pending' order by created_at desc limit 1;
  if pend is not null then p := p || (pend - 'docs' - 'status' - 'id' - 'user_id'); end if;
  k := p->>'kind';
  need_pub := case k when 'driver' then 2 when 'hotel' then 8 else 3 end;
  need_trip := case k when 'hotel' then 0 when 'driver' then 0 else 10 end;
  photos := coalesce(p->'photos', '[]'::jsonb); docs := coalesce(p->'docs', '[]'::jsonb);
  select count(*) into npub from jsonb_array_elements_text(photos) v where v not like '%/trip-%';
  npub := npub + (select count(*) from jsonb_array_elements(docs) d where d->>'kind' = 'extra');
  if k = 'driver' then   -- photos added to the driver's vehicles count as car photos too
    npub := npub + coalesce((select sum(coalesce(array_length(u.photos, 1), 0)) from public.partner_units u
                              where u.partner_id = pid and u.unit_kind = 'vehicle' and u.status <> 'rejected'), 0);
  end if;
  select count(*) into ntrip from jsonb_array_elements_text(photos) v where v like '%/trip-%';
  ntrip := ntrip + (select count(*) from jsonb_array_elements(docs) d where d->>'kind' = 'trip');
  select count(*) into nlic from jsonb_array_elements(docs) d where d->>'kind' = 'license';
  ln := trim(coalesce(p->>'license_no', ''));
  if coalesce(p->>'photo', '') = '' then m := array_append(m, 'photo'); end if;
  if npub < need_pub then m := array_append(m, ('pub:' || npub || '/' || need_pub)); end if;
  if need_trip > 0 and ntrip < need_trip then m := array_append(m, ('trip:' || ntrip || '/' || need_trip)); end if;
  if k = 'guide' then
    if ln = '' or ln ~ '^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$' or length(regexp_replace(ln, '\W', '', 'g')) < 4 then m := array_append(m, 'license_no'); end if;
  end if;
  if k in ('guide','driver') and nlic = 0 then m := array_append(m, 'license_doc'); end if;
  if k = 'guide' and jsonb_array_length(coalesce(p->'languages', '[]'::jsonb)) = 0 then m := array_append(m, 'languages'); end if;
  if k = 'guide' and jsonb_array_length(coalesce(p->'cities', '[]'::jsonb)) = 0 and coalesce(p->>'city', '') = '' then m := array_append(m, 'cities'); end if;
  if k not in ('hotel', 'driver') and coalesce(p->>'birth_year', '') = '' then m := array_append(m, 'birth_year'); end if;
  if coalesce(p->>'telegram', '') = '' and coalesce(p->>'tg_chat_id', '') = '' and not (k = 'driver' and coalesce(p->>'phone', '') <> '') then m := array_append(m, 'telegram'); end if;
  if k = 'driver' then
    if coalesce(p->>'city', '') = '' and coalesce(p->>'home_area', '') = '' then m := array_append(m, 'home'); end if;
  elsif coalesce(p->>'home_area', '') = '' or coalesce(p->>'home_address', '') = '' then m := array_append(m, 'home'); end if;
  return m;
end $$;
revoke all on function public.partner_missing(uuid) from public, anon;
grant execute on function public.partner_missing(uuid) to authenticated;

-- drivers already waiting with a deadline: recompute what is missing under the new rules (the hourly check does the rest)
update public.partners set fix_items = public.partner_missing(id) where kind = 'driver' and (fix_deadline is not null or auto_paused);

select 'ok' as result;
