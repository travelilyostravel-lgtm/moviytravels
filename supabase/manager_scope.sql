-- =====================================================================
-- Moviy Nomad — every manager has an own cabinet (2026-11-30, founder)
-- Simple words:
--   A manager sees ONLY own clients: the clients of requests given to him/her (assigned_to),
--   their messages, visits and cabinet requests. Another manager does not see them.
--   The founder sees everything. Requests, B2B bookings and agencies were already per manager.
--   Clients without any request (only signed in on the site) — only the founder sees them.
-- Run once in Supabase → SQL Editor (after customer_cabinet.sql). Safe to re-run.
-- =====================================================================

drop policy if exists site_customers_staff on public.site_customers;
create policy site_customers_staff on public.site_customers for select to authenticated
  using (public.is_admin() or public.staff_sees_customer(id));
-- a manager may write notes / phone of own clients
drop policy if exists site_customers_mgr_upd on public.site_customers;
create policy site_customers_mgr_upd on public.site_customers for update to authenticated
  using (public.staff_sees_customer(id)) with check (public.staff_sees_customer(id));

drop policy if exists site_events_staff on public.site_events;
create policy site_events_staff on public.site_events for select to authenticated
  using (public.is_admin() or (customer_id is not null and public.staff_sees_customer(customer_id)));
drop policy if exists site_visitors_staff on public.site_visitors;
create policy site_visitors_staff on public.site_visitors for select to authenticated
  using (public.is_admin() or (customer_id is not null and public.staff_sees_customer(customer_id)));

-- opening a client's cabinet: only the founder or the client's own manager (same function, narrower check)
create or replace function public.cabinet_set_status(p_customer uuid, p_status text) returns text
language plpgsql security definer set search_path = public as $$
declare c record;
begin
  if not (public.is_admin() or public.staff_sees_customer(p_customer)) then raise exception 'not allowed'; end if;
  if p_status not in ('approved','blocked','pending') then raise exception 'bad status'; end if;
  update public.site_customers set account_status = p_status,
         approved_at = case when p_status = 'approved' then now() else approved_at end,
         approved_by = case when p_status = 'approved' then auth.uid() else approved_by end
   where id = p_customer returning * into c;
  if not found then raise exception 'not found'; end if;
  if p_status = 'approved' then
    if c.auth_user_id is not null then
      update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = c.auth_user_id;
    end if;
    perform public.notify_add('site_customers', c.id, 'account_ok', c.email, c.lang);
  end if;
  return p_status;
end $$;

-- red badges: a manager counts only own clients' cabinet requests
create or replace function public.staff_inbox() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'unread', (select count(*) from public.request_messages m where m.author = 'client' and m.read_at is null and public.staff_sees_customer(m.customer_id)),
    'pending', (select count(*) from public.site_customers c where c.account_status = 'pending' and (public.is_admin() or public.staff_sees_customer(c.id))));
$$;

select 'ok' as result;
