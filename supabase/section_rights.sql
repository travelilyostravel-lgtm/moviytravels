-- =====================================================================
-- Moviy Nomad — section rights on the server (2026-11-30)
-- Simple words:
--   The side menu already hides sections a manager may not use. This file makes the database check the
--   same thing, so a manager cannot change data of a hidden section even with a direct link or a script.
--   * Narxlar (price_config) and Jamoa (staff_invites, admin_devices): already founder-only — no change.
--   * Hamkorlar: approving / pausing partners, reviews, changes, rates, units and busy days — only the
--     founder or a manager whose menu includes «Hamkorlar» (sales and ops by default — founder, 30.11).
--   * Statistika: read only, no data to change. Mijozlar bazasi: changes already founder-only.
--   Partners themselves keep editing their own data as before.
-- Needs supabase/admin_nav.sql first. Run once in Supabase → SQL Editor. Safe to re-run.
-- =====================================================================

-- does the signed-in manager have this section in the menu? (same defaults as the side menu)
create or replace function public.mgr_can(sec text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_manager() and exists (
    select 1 from public.profiles p where p.id = auth.uid() and sec = any(coalesce(nullif(p.sections, '{}'),
      case p.desk when 'ops' then array['bookings','groups','partners']
                  when 'content' then array['posts','events','food']
                  else array['requests','bookings','agencies','customers','groups','tourcfg','partners'] end)));
$$;
grant execute on function public.mgr_can(text) to authenticated;

drop policy if exists partners_manager_update on public.partners;
create policy partners_manager_update on public.partners for update to authenticated
  using (public.mgr_can('partners')) with check (public.mgr_can('partners'));
drop policy if exists partner_reviews_manager_update on public.partner_reviews;
create policy partner_reviews_manager_update on public.partner_reviews for update to authenticated
  using (public.mgr_can('partners')) with check (public.mgr_can('partners'));
drop policy if exists partner_units_own on public.partner_units;
create policy partner_units_own on public.partner_units for all to authenticated
  using (partner_id = public.my_partner() or public.is_admin() or public.mgr_can('partners'))
  with check (partner_id = public.my_partner() or public.is_admin() or public.mgr_can('partners'));
drop policy if exists partner_busy_own on public.partner_busy;
create policy partner_busy_own on public.partner_busy for all to authenticated
  using (partner_id = public.my_partner() or public.is_admin() or public.mgr_can('partners'))
  with check (partner_id = public.my_partner() or public.is_admin() or public.mgr_can('partners'));

-- the three decision functions: same as before, only the manager check is narrower
create or replace function public.admin_partner_approve_fix(pid uuid, note text, days int default 3) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m text[]; dl timestamptz;
begin
  if not (public.is_admin() or public.mgr_can('partners')) then raise exception 'not allowed'; end if;
  m := public.partner_missing(pid);
  if m is null then raise exception 'partner not found'; end if;
  dl := case when coalesce(array_length(m, 1), 0) = 0 then null else public.add_workdays(now(), greatest(coalesce(days, 3), 1)) end;
  update public.partners set status = 'approved', approved_at = coalesce(approved_at, now()), admin_note = nullif(trim(coalesce(note, '')), ''),
         fix_deadline = dl, fix_items = m, auto_paused = false, updated_at = now(),
         fix_log = fix_log || jsonb_build_array(jsonb_build_object('t', now(), 'e', case when dl is null then 'approved_complete' else 'approved_with_fixes' end, 'missing', m, 'deadline', dl))
   where id = pid;
  if dl is not null then perform public.partner_tg_notify(pid, 'given'); end if;
  return jsonb_build_object('deadline', dl, 'missing', m);
end $$;

create or replace function public.admin_rates_decide(p_partner uuid, p_ok boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (public.is_admin() or public.mgr_can('partners')) then raise exception 'not allowed'; end if;
  if p_ok then
    update public.partners set rates = coalesce(rates_new, rates), rates_new = null, rates_ok_at = now(),
           price_day = coalesce((coalesce(rates_new, rates)->>'full_day')::numeric, price_day)
     where id = p_partner;
  else
    update public.partners set rates_new = null where id = p_partner;
  end if;
end $$;

create or replace function public.partner_change_decide(cid bigint, ok boolean, note text) returns void
language plpgsql security definer set search_path = public as $$
declare c public.partner_changes;
begin
  if not (public.is_admin() or public.mgr_can('partners')) then raise exception 'not allowed'; end if;
  select * into c from public.partner_changes where id = cid and status = 'pending';
  if not found then raise exception 'not found'; end if;
  if ok then perform public.partner_apply(c.partner_id, c.data); end if;
  update public.partner_changes set status = case when ok then 'approved' else 'rejected' end, admin_note = nullif(left(trim(coalesce(note, '')), 500), ''),
         decided_at = now(), decided_by = auth.uid() where id = cid;
end $$;

select 'ok' as result;
