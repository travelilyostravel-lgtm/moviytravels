-- 2026-12-10 (founder): all conversations happen in the admin portal — the manager reads AND replies on the
-- client's card; the reply leaves through the client's channel. First channel: e-mail (sent by the Gmail script
-- inside moviynomad4214@gmail.com, as a reply in the same Gmail thread). Telegram / WhatsApp / Instagram later.

alter table public.lead_messages add column if not exists send_status text check (send_status in ('queued','sent','failed'));
alter table public.lead_messages add column if not exists send_error text;
alter table public.lead_messages add column if not exists author uuid default auth.uid();
alter table public.lead_messages add column if not exists author_name text;
create index if not exists lead_messages_queue on public.lead_messages (channel, send_status) where send_status = 'queued';

-- a manager writes replies only on his own cards (the founder on any card)
drop policy if exists lead_messages_mgr_ins on public.lead_messages;
create policy lead_messages_mgr_ins on public.lead_messages for insert to authenticated
  with check (direction = 'out' and send_status = 'queued' and public.mgr_request(request_id));

-- the Gmail script takes the queued e-mails …
create or replace function public.inbox_outbox_take(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.inbox_settings;
begin
  select * into s from public.inbox_settings where id = 1;
  if p_key is null or p_key <> s.gmail_key then raise exception 'bad key'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'to', to_addr, 'subject', subject, 'body', body, 'thread', thread_key) order by created_at)
                   from (select * from public.lead_messages where channel = 'email' and send_status = 'queued' order by created_at limit 20) q), '[]'::jsonb);
end $$;
revoke all on function public.inbox_outbox_take(text) from public;
grant execute on function public.inbox_outbox_take(text) to anon;

-- … and reports back (the Gmail id of the sent mail is stored, so the regular sync never adds it twice)
create or replace function public.inbox_outbox_done(p_key text, p_id uuid, p_ok boolean, p_err text, p_ext text, p_thread text) returns void
language plpgsql security definer set search_path = public as $$
declare s public.inbox_settings;
begin
  select * into s from public.inbox_settings where id = 1;
  if p_key is null or p_key <> s.gmail_key then raise exception 'bad key'; end if;
  if p_ok and p_ext is not null and exists (select 1 from public.lead_messages where channel = 'email' and external_id = p_ext and id <> p_id) then
    delete from public.lead_messages where channel = 'email' and external_id = p_ext and id <> p_id;   -- the sync was faster: keep the portal copy
  end if;
  update public.lead_messages
     set send_status = case when p_ok then 'sent' else 'failed' end, send_error = case when p_ok then null else left(p_err, 500) end,
         external_id = coalesce(p_ext, external_id), thread_key = coalesce(p_thread, thread_key), sent_at = case when p_ok then now() else sent_at end
   where id = p_id;
end $$;
revoke all on function public.inbox_outbox_done(text, uuid, boolean, text, text, text) from public;
grant execute on function public.inbox_outbox_done(text, uuid, boolean, text, text, text) to anon;
select 'ok' as result;
