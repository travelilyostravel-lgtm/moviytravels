-- 07.12.2026 (founder): many local drivers left the registration half-way because of the photo steps.
--   Local driver — REQUIRED: his own main photo; at least 1 car; for EACH car its own photos (at least 3: outside, interior, boot).
--   Optional (no 3-day deadline, card is not removed): photos with travellers, driving licence photo, techpassport,
--   separate interior / boot photos, home area / address. The admin may still write a note asking for them.
--   Transport company and all other partners keep their rules. The admin's car-condition notes (fix_notes) keep working.
-- Run once in Supabase → SQL Editor (after transport_modes.sql). Safe to run again.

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
  need_pub := case when k = 'driver' and co then 3 when k = 'driver' then 0 when k = 'hotel' then 8 else 3 end;   -- local driver: checked per car below
  need_trip := case when k in ('hotel', 'driver') then 0 else 10 end;   -- 07.12.2026: photos with travellers are optional for transport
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
  if (k = 'guide' or (k = 'driver' and co)) and nlic = 0 then m := array_append(m, 'license_doc'); end if;   -- local driver: licence photo optional
  if k = 'guide' and jsonb_array_length(coalesce(p->'languages', '[]'::jsonb)) = 0 then m := array_append(m, 'languages'); end if;
  if k = 'guide' and jsonb_array_length(coalesce(p->'cities', '[]'::jsonb)) = 0 and coalesce(p->>'city', '') = '' then m := array_append(m, 'cities'); end if;
  if k not in ('hotel', 'driver') and coalesce(p->>'birth_year', '') = '' then m := array_append(m, 'birth_year'); end if;
  if coalesce(p->>'telegram', '') = '' and coalesce(p->>'tg_chat_id', '') = '' and not (k = 'driver' and not co and coalesce(p->>'phone', '') <> '') then m := array_append(m, 'telegram'); end if;
  if k = 'driver' and not co then
    null;   -- 07.12.2026: home area / address optional for a local driver
  elsif k = 'driver' and co then
    if coalesce(p->>'home_address', '') = '' then m := array_append(m, 'home'); end if;
  elsif coalesce(p->>'home_area', '') = '' or coalesce(p->>'home_address', '') = '' then m := array_append(m, 'home'); end if;
  if k = 'driver' then
    -- 07.12.2026 (founder): a local driver must give only his own photo and the photos of EACH car (at least 3, inside the car's
    -- own template); techpassport, licence, interior / boot as separate photos and photos with travellers are optional.
    -- Older registrations kept car photos on the card itself: with a single car, 3+ card photos still count.
    if not co then
      select count(*) into ncar from public.partner_units u where u.partner_id = pid and u.unit_kind = 'vehicle' and u.status <> 'rejected';
      if ncar = 0 then m := array_append(m, 'vehicle');
      elsif exists (select 1 from public.partner_units u where u.partner_id = pid and u.unit_kind = 'vehicle' and u.status <> 'rejected'
                      and coalesce(array_length(u.photos, 1), 0) < 3)
            and not (ncar = 1 and (select count(*) from jsonb_array_elements_text(photos) v where v not like '%/trip-%') >= 3) then
        m := array_append(m, 'veh_photos');
      end if;
    else
      if (select count(*) from jsonb_array_elements(docs) d where d->>'kind' in ('vehicle', 'car')) = 0 then m := array_append(m, 'tech_doc'); end if;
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

-- recount open items now; partner_fix_tick (every hour at :17) clears the deadline of drivers that are now complete
update public.partners set fix_items = public.partner_missing(id) where kind = 'driver' and (fix_deadline is not null or auto_paused);
select id, name, fix_deadline, fix_items from public.partners where kind = 'driver' and (fix_deadline is not null or auto_paused) order by name;
