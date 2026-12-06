-- 06.12.2026 (founder): transport partners write, for every vehicle, what they charge for a whole tour route
-- (first route: «Qishki O'zbekiston» / winter_tash_5, 5 days). Stored as netto $ per route: {"winter_tash_5": 450}.
-- Admin approves the vehicle as usual; «Konfigurator va mashinalar → Saqlash» copies approved vehicles with a route price
-- into the tour configurator, so the tourist picks the car on the tour page and the price is calculated automatically.
-- The route price is NETTO and private: not in partner_units_public (the site gets only the marked-up configurator copy).
-- Run once in Supabase → SQL Editor. Safe to run again.

alter table public.partner_units add column if not exists route_prices jsonb not null default '{}'::jsonb;

-- same guard as supabase/tg_reg.sql, plus route_prices (a change sends the vehicle back to review; values checked)
create or replace function public.partner_units_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text; v numeric;
begin
  new.updated_at := now();
  -- route prices: an object of tour id → positive number up to 50 000 $; anything else is dropped
  if new.route_prices is null or jsonb_typeof(new.route_prices) <> 'object' then new.route_prices := '{}'::jsonb; end if;
  for k in select jsonb_object_keys(new.route_prices) loop
    begin v := (new.route_prices->>k)::numeric; exception when others then v := null; end;
    if k !~ '^[a-z0-9_]{2,40}$' or v is null or v <= 0 or v > 50000 then new.route_prices := new.route_prices - k; end if;
  end loop;
  if coalesce(auth.role(), '') = 'service_role' then
    if tg_op = 'INSERT' then new.status := 'pending'; new.approved_at := null; end if;
    if coalesce(new.price_netto, 0) < 0 or coalesce(new.price_netto, 0) > 20000 then raise exception 'price'; end if;
    return new;
  end if;
  if public.is_admin() or public.is_manager() then
    if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then new.approved_at := now(); end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending'; new.admin_note := null; new.approved_at := null;
    new.partner_id := public.my_partner();
    if new.partner_id is null then raise exception 'not a partner'; end if;
  else
    if new.partner_id <> old.partner_id then raise exception 'not allowed'; end if;
    new.admin_note := old.admin_note;
    if new.status = 'hidden' and old.status = 'approved'
       and (new.name, new.class, new.capacity, new.beds, new.qty, new.luggage, new.year, new.plate, new.ac, new.breakfast, new.features, new.price_netto, new.price_transfer, new.photos, new.docs, new.route_prices)
           is not distinct from
           (old.name, old.class, old.capacity, old.beds, old.qty, old.luggage, old.year, old.plate, old.ac, old.breakfast, old.features, old.price_netto, old.price_transfer, old.photos, old.docs, old.route_prices) then
      return new;
    end if;
    if new.status = 'approved' and old.status = 'hidden'
       and (new.name, new.class, new.capacity, new.beds, new.qty, new.luggage, new.year, new.plate, new.ac, new.breakfast, new.features, new.price_netto, new.price_transfer, new.photos, new.docs, new.route_prices)
           is not distinct from
           (old.name, old.class, old.capacity, old.beds, old.qty, old.luggage, old.year, old.plate, old.ac, old.breakfast, old.features, old.price_netto, old.price_transfer, old.photos, old.docs, old.route_prices)
       and old.approved_at is not null then
      return new;
    end if;
    new.status := 'pending'; new.approved_at := null;
  end if;
  new.name := left(trim(new.name), 120); new.plate := left(new.plate, 20);
  if coalesce(new.price_netto, 0) < 0 or coalesce(new.price_netto, 0) > 20000 then raise exception 'price'; end if;
  if coalesce(new.qty, 1) < 1 or new.qty > 999 then raise exception 'qty'; end if;
  if coalesce(array_length(new.photos, 1), 0) > 15 then new.photos := new.photos[1:15]; end if;
  return new;
end $$;

notify pgrst, 'reload schema';
select 'ok' as result;
