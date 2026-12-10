-- 2026-12-10 (founder): a manager who talks to a client anywhere (Telegram, WhatsApp, Instagram, phone, office…)
-- can create the client's card in the pipeline by hand («＋ Tez qo'shish», like Omon CRM).
-- The card is always the manager's own (assigned_to = the manager); the founder can create cards for anyone.
drop policy if exists site_requests_mgr_ins on public.site_requests;
create policy site_requests_mgr_ins on public.site_requests for insert to authenticated
  with check (public.is_manager() and assigned_to = auth.uid());
grant insert on public.site_requests to authenticated;
select 'ok' as result;
