-- =====================================================================
-- Moviy Nomad — a partner on the site can change EVERY field of the card (2026-12-01, founder)
-- Simple words:
--   Before: after approval the name, birth year, licence / guide certificate number, company and INN were locked.
--   Now: the partner (guide, driver, hotel …) may change them too. As before, nothing goes to the site directly:
--   the change goes to Admin → Hamkorlar as a request, the founder or a manager approves it, then the card updates.
--   Still never changed by the partner: kind, status, commission (fee_pct). Private documents save directly (not public).
-- Replaces the version in partner_card_rules.sql. Run once in Supabase → SQL Editor. Safe to re-run.
-- =====================================================================
create or replace function public.partner_request_change(p jsonb, comment text) returns bigint
language plpgsql security definer set search_path = public as $$
declare me public.partners; nid bigint;
begin
  select * into me from public.partners where user_id = auth.uid();
  if not found then raise exception 'not a partner'; end if;
  if length(trim(coalesce(comment, ''))) < 3 then raise exception 'comment required'; end if;
  p := p - 'docs' - 'fee_pct' - 'status' - 'kind';
  delete from public.partner_changes where partner_id = me.id and status = 'pending';   -- one open request at a time: the newest wins
  insert into public.partner_changes (partner_id, data, comment) values (me.id, p, left(trim(comment), 1000)) returning id into nid;
  return nid;
end $$;
grant execute on function public.partner_request_change(jsonb, text) to authenticated;
select 'ok' as result;
