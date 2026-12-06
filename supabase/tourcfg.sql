-- =====================================================================
-- Moviy Nomad — tour configurator on the server (29.11.2026). Run once in Supabase → SQL Editor. Safe to re-run.
-- Adds NOTHING to existing tables. Only for agent bookings of configurator tours (Oltin uchburchak …):
--   the server recalculates the price from the published configurator prices (price_config "public".cfgPub)
--   and the agent's selection (bookings.config.cfg), so brutto, netto (= B2B) and commission are exact:
--   B2C = ceil(netto × (1+ustama) / 5) × 5, commission = round(B2C × agent %)  [06.12.2026: agent 12% of B2C], B2B = B2C − commission.
-- 06.12.2026: route-only cars (day price 0) are skipped; route-priced tours are not repriced here.
-- The same formula as assets/js/tourcfg.js (the website and agent portal). Nothing the browser sends can change it.
-- =====================================================================

create or replace function public.tourcfg_quote(p_tid text, p_sel jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  c jsonb; t jsonb; rooms jsonb; vs jsonb; veh jsonb; g jsonb;
  v_pax int; v_max int; v_tier text; v_cat text; v_single boolean;
  ck text; cv jsonb;
  v_room numeric := 0; v_twin numeric; v_hotel numeric; v_trains numeric := 0; v_transport numeric; v_guide numeric;
  v_lx numeric; v_res numeric := 0; v_raw numeric; v_k numeric; v_rate numeric; v_step numeric; v_b2c numeric; v_comm numeric; v_sa numeric;
begin
  select data->'cfgPub' into c from public.price_config where id = 'public';
  if c is null then return null; end if;
  t := c->'tours'->p_tid; if t is null then return null; end if;
  if t ? 'route' then return null; end if;   -- route-priced tours (winter tour): priced by the website formula, not here
  v_max := coalesce((t->>'maxPax')::int, 17);
  v_pax := greatest(1, least(v_max, round(coalesce((p_sel->>'pax')::numeric, 2))::int));
  v_tier := coalesce(p_sel->>'tier', '3'); rooms := c->'hotels'->v_tier; if rooms is null then return null; end if;
  select key into v_cat from jsonb_each(coalesce(c->'cats', '{"small":[1,5],"minibus":[6,9],"sprinter":[10,17]}'::jsonb))
    where v_pax between (value->>0)::int and (value->>1)::int limit 1;
  select coalesce(jsonb_agg(x order by (x->>'day')::numeric), '[]'::jsonb) into vs from jsonb_array_elements(c->'vehicles') x
    where coalesce((x->>'active')::boolean, true) and x->>'cat' = v_cat and coalesce(nullif(x->>'day', '')::numeric, 0) > 0;
  if jsonb_array_length(vs) = 0 then
    select coalesce(jsonb_agg(x order by (x->>'day')::numeric), '[]'::jsonb) into vs from jsonb_array_elements(c->'vehicles') x
      where coalesce((x->>'active')::boolean, true) and coalesce(nullif(x->>'seats', '')::numeric, 0) >= v_pax and coalesce(nullif(x->>'day', '')::numeric, 0) > 0;
  end if;
  if jsonb_array_length(vs) = 0 then return null; end if;
  select x into veh from jsonb_array_elements(vs) x where x->>'id' = p_sel->>'vehicle' limit 1;
  if veh is null then veh := vs->0; end if;
  v_single := v_pax = 1 or coalesce((p_sel->>'single')::boolean, false);
  for ck, cv in select key, value from jsonb_each(t->'nights') loop
    v_room := v_room + coalesce(nullif(rooms->>ck, '')::numeric, 0) * coalesce(nullif(cv #>> '{}', '')::numeric, 0);
  end loop;
  v_twin := v_room / 2; v_hotel := case when v_single then v_room else v_twin end;
  select coalesce(sum(coalesce(nullif(c->'trains'->>x, '')::numeric, 0)), 0) into v_trains from jsonb_array_elements_text(coalesce(t->'trains', '[]'::jsonb)) x;
  v_transport := coalesce(nullif(veh->>'day', '')::numeric, 0) * coalesce((t->>'vehDays')::numeric, 0) / v_pax;
  g := coalesce(c->'guide', '{}'::jsonb);
  v_lx := coalesce(nullif(c->'langs'->>coalesce(p_sel->>'lang', 'en'), '')::numeric, coalesce(nullif(c->>'langDefault', '')::numeric, 0));
  v_guide := (coalesce((g->>'fee')::numeric, 0) * coalesce((t->>'feeDays')::numeric, 0) + coalesce((g->>'meals')::numeric, 0) * coalesce((t->>'mealDays')::numeric, 0)
    + coalesce((g->>'room')::numeric, 0) * coalesce((t->>'roomNights')::numeric, 0) + v_trains + v_lx * coalesce((t->>'feeDays')::numeric, 0)) / v_pax;
  select coalesce(sum(nullif(x, '')::numeric), 0) into v_res from jsonb_array_elements_text(coalesce(t->'reserves', '[]'::jsonb)) x;
  v_raw := v_hotel + v_transport + v_guide + v_trains + coalesce(nullif(t->>'entries', '')::numeric, 0) + coalesce(nullif(t->>'dinner', '')::numeric, 0) + v_res;
  v_k := coalesce(nullif(c->>'k', '')::numeric, 1); v_rate := coalesce(nullif(c->>'commRate', '')::numeric, 0);
  v_step := coalesce(nullif(c->>'roundTo', '')::numeric, 5); if v_step <= 0 then v_step := 1; end if;
  v_sa := ceil(round(v_twin * v_k, 6) / v_step - 0.000000001) * v_step;
  if v_single and v_pax > 1 then
    v_b2c := ceil(round((v_raw - v_hotel + v_twin) * v_k, 6) / v_step - 0.000000001) * v_step + v_sa;
  else
    v_b2c := ceil(round(v_raw * v_k, 6) / v_step - 0.000000001) * v_step;
  end if;
  v_comm := round(round(v_b2c * v_rate, 6));
  return jsonb_build_object('pax', v_pax, 'tier', v_tier, 'vehicle', veh->>'id', 'single', v_single, 'b2c', v_b2c, 'comm', v_comm, 'b2b', v_b2c - v_comm, 'single_add', v_sa);
end $$;
grant execute on function public.tourcfg_quote(text, jsonb) to anon, authenticated;

-- Runs after bookings_guard (triggers fire in name order) on new agent bookings of configurator tours only.
create or replace function public.bookings_tourcfg() returns trigger
language plpgsql security definer set search_path = public as $$
declare q jsonb;
begin
  if new.config is null or not (new.config ? 'cfg') then return new; end if;
  q := public.tourcfg_quote(new.tour_id, new.config->'cfg');
  if q is null then return new; end if;
  new.pax := (q->>'pax')::int;
  new.brutto := (q->>'b2c')::numeric * new.pax;
  new.netto := (q->>'b2b')::numeric * new.pax;
  new.commission_pct := round((1 - new.netto / nullif(new.brutto, 0)) * 100, 2);
  return new;
end $$;
drop trigger if exists y_bookings_tourcfg on public.bookings;
create trigger y_bookings_tourcfg before insert on public.bookings for each row execute function public.bookings_tourcfg();
