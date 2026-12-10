-- 06.12.2026 (founder): transport partners register in two ways, each with its own requirements.
--   Local driver (extra.company_type = 'person'): main photo of the driver, 3 photos with travellers, car photos — outside,
--     interior (at least 2) and boot (together with photos of his vehicles at least 4), driving licence photo, techpassport photo.
--   Transport company (extra.company_type = 'company'): main photo (logo / office / fleet), at least 3 vehicle photos,
--     state registration certificate, passenger transport licence (number + photo), insurance policy, techpassport, tax number (INN),
--     legal address, e-mail, Telegram.
--   Both: car / minivan no older than 10 years (06.12.2026 20:22, founder; was 2012+), minibus / bus 2010 or later; Matiz, Tico, Damas, Labo are not accepted.
-- Defects of a car seen on the photos (dirty interior, things in the boot, worn seats, no A/C…) are written by the admin into
-- partners.fix_notes. They count as missing until the partner sends a change (new photos / data) after the note — then the
-- admin looks again. Missing items keep the usual rule: 3 working days, then the card is taken off the site automatically
-- (supabase/partner_fix.sql → partner_fix_tick). Guides, hotels and other partners keep their rules.
-- Run once in Supabase → SQL Editor (after route_prices.sql and driver_soft.sql). Safe to run again.

alter table public.partners add column if not exists fix_notes text[] not null default '{}';
alter table public.partners add column if not exists fix_notes_at timestamptz;

create or replace function public.partner_missing(pid uuid) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare p jsonb; pend jsonb; k text; co boolean; need_pub int; need_trip int; m text[] := '{}';
        photos jsonb; docs jsonb; npub int; ntrip int; nlic int; ln text; nsalon int; ntrunk int; ncar int; nveh int;
        notes text[]; nat timestamptz; x text; changed boolean;
begin
  select to_jsonb(t) into p from public.partners t where id = pid;
  if p is null then return null; end if;
  notes := coalesce((select fix_notes from public.partners where id = pid), '{}'); nat := (select fix_notes_at from public.partners where id = pid);
  select data into pend from public.partner_changes where partner_id = pid and status = 'pending' order by created_at desc limit 1;
  if pend is not null then p := p || (pend - 'docs' - 'status' - 'id' - 'user_id'); end if;
  k := p->>'kind';
  co := k = 'driver' and (coalesce(p->'extra'->>'company_type', '') = 'company' or (coalesce(p->'extra'->>'company_type', '') = '' and coalesce(p->>'company', '') <> ''));
  need_pub := case when k = 'driver' and co then 3 when k = 'driver' then 4 when k = 'hotel' then 8 else 3 end;
  need_trip := case when k = 'hotel' then 0 when k = 'driver' and co then 0 when k = 'driver' then 3 else 10 end;
  photos := coalesce(p->'photos', '[]'::jsonb); docs := coalesce(p->'docs', '[]'::jsonb);
  select count(*) into npub from jsonb_array_elements_text(photos) v where v not like '%/trip-%';
  npub := npub + (select count(*) from jsonb_array_elements(docs) d where d->>'kind' = 'extra');
  if k = 'driver' then   -- photos added to the vehicles count as car photos too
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
  if coalesce(p->>'telegram', '') = '' and coalesce(p->>'tg_chat_id', '') = '' and not (k = 'driver' and not co and coalesce(p->>'phone', '') <> '') then m := array_append(m, 'telegram'); end if;
  if k = 'driver' and not co then
    if coalesce(p->>'city', '') = '' and coalesce(p->>'home_area', '') = '' then m := array_append(m, 'home'); end if;
  elsif k = 'driver' and co then
    if coalesce(p->>'home_address', '') = '' then m := array_append(m, 'home'); end if;
  elsif coalesce(p->>'home_area', '') = '' or coalesce(p->>'home_address', '') = '' then m := array_append(m, 'home'); end if;
  if k = 'driver' then
    -- techpassport for everyone; a local driver also shows the interior and the boot; a company shows its papers
    if (select count(*) from jsonb_array_elements(docs) d where d->>'kind' in ('vehicle', 'car')) = 0 then m := array_append(m, 'tech_doc'); end if;
    if not co then
      select count(*) into nsalon from jsonb_array_elements_text(photos) v where v like '%/salon-%';
      select count(*) into ntrunk from jsonb_array_elements_text(photos) v where v like '%/trunk-%';
      -- photos sent through the Telegram bot or added in the cabinet are not split by angle: 4+ vehicle photos, or 8+ card photos, count as interior + boot
      select coalesce(sum(coalesce(array_length(u.photos, 1), 0)), 0) into nveh from public.partner_units u where u.partner_id = pid and u.unit_kind = 'vehicle' and u.status <> 'rejected';
      if nsalon < 2 and nveh < 4 and npub < 8 then m := array_append(m, ('salon:' || nsalon || '/2')); end if;
      if ntrunk < 1 and nveh < 4 and npub < 8 then m := array_append(m, 'trunk'); end if;
    else
      if (select count(*) from jsonb_array_elements(docs) d where d->>'kind' = 'registration') = 0 then m := array_append(m, 'reg_doc'); end if;
      if (select count(*) from jsonb_array_elements(docs) d where d->>'kind' = 'insurance') = 0 then m := array_append(m, 'ins_doc'); end if;
      if ln = '' then m := array_append(m, 'license_no'); end if;
      if coalesce(p->>'inn', '') = '' then m := array_append(m, 'inn'); end if;
      if coalesce(p->>'email', '') = '' or coalesce(p->>'email', '') like '%@haydovchi.moviy-travel.uz' then m := array_append(m, 'email'); end if;
    end if;
    -- vehicle standard: year and model
    if exists (select 1 from public.partner_units u where u.partner_id = pid and u.unit_kind = 'vehicle' and u.status <> 'rejected'
                and (u.year is null or u.year < case when u.class in ('minibus', 'bus') then 2010 else extract(year from now())::int - 10 end
                     or lower(u.name) ~ '\m(matiz|tico|damas|labo)\M')) then m := array_append(m, 'old_car'); end if;
  end if;
  -- defects the admin wrote (dirty interior, things in the boot…): open until the partner sends a change after the note
  if coalesce(array_length(notes, 1), 0) > 0 then
    changed := nat is not null and (exists (select 1 from public.partner_changes c where c.partner_id = pid and c.created_at > nat)
                                    or exists (select 1 from public.partner_units u where u.partner_id = pid and u.updated_at > nat));
    if not changed then foreach x in array notes loop m := array_append(m, 'note:' || left(x, 200)); end loop; end if;
  end if;
  return m;
end $$;
revoke all on function public.partner_missing(uuid) from public, anon;
grant execute on function public.partner_missing(uuid) to authenticated;

-- admin: write the defects of a vehicle / card (empty list = clear them)
create or replace function public.admin_partner_notes(pid uuid, notes text[]) returns text[]
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_admin() or public.is_manager()) then raise exception 'not allowed'; end if;
  update public.partners set fix_notes = coalesce((select array_agg(left(trim(n), 200)) from unnest(coalesce(notes, '{}')) n where trim(n) <> ''), '{}'),
         fix_notes_at = now(), updated_at = now(),
         fix_log = fix_log || jsonb_build_array(jsonb_build_object('t', now(), 'e', 'notes', 'notes', notes))
   where id = pid;
  return public.partner_missing(pid);
end $$;
revoke all on function public.admin_partner_notes(uuid, text[]) from public, anon;
grant execute on function public.admin_partner_notes(uuid, text[]) to authenticated;

update public.partners set fix_items = public.partner_missing(id) where kind = 'driver' and (fix_deadline is not null or auto_paused);
select 'ok' as result;
