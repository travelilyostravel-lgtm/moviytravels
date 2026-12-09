-- 2026-12-09 (founder): leads from Gmail (later Telegram, WhatsApp, Instagram) fall into the «Yangi lid» column
-- of the admin pipeline, and every request card shows the whole conversation history.
--   lead_messages      one row per message (in = from the client, out = from us), linked to a site_requests row
--   inbox_settings     the secret the Gmail script sends (only the founder can read it, in Admin)
--   inbox_ingest()     called by the Google Apps Script inside moviynomad4214@gmail.com every 5 minutes

create table if not exists public.lead_messages (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid references public.site_requests(id) on delete cascade,
  channel      text not null check (channel in ('email','telegram','whatsapp','instagram','site','phone')),
  direction    text not null check (direction in ('in','out')),
  external_id  text,
  thread_key   text,
  from_addr    text,
  from_name    text,
  to_addr      text,
  subject      text,
  body         text,
  attachments  jsonb not null default '[]'::jsonb,
  sent_at      timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  read_at      timestamptz
);
create unique index if not exists lead_messages_ext on public.lead_messages (channel, external_id);
create index if not exists lead_messages_req on public.lead_messages (request_id, sent_at);
create index if not exists lead_messages_thread on public.lead_messages (channel, thread_key);

alter table public.lead_messages enable row level security;
drop policy if exists lead_messages_admin on public.lead_messages;
create policy lead_messages_admin on public.lead_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists lead_messages_mgr on public.lead_messages;
create policy lead_messages_mgr on public.lead_messages for select to authenticated using (public.mgr_request(request_id));
drop policy if exists lead_messages_mgr_upd on public.lead_messages;
create policy lead_messages_mgr_upd on public.lead_messages for update to authenticated using (public.mgr_request(request_id)) with check (public.mgr_request(request_id));

create table if not exists public.inbox_settings (
  id          int primary key default 1 check (id = 1),
  gmail_key   text not null default (md5(random()::text || clock_timestamp()::text) || md5(random()::text)),
  gmail_last  timestamptz,
  gmail_count int not null default 0,
  ignore_from text[] not null default array['noreply','no-reply','donotreply','mailer-daemon','notifications','notification','newsletter','news@','info@accounts.google','google.com','facebookmail.com','instagram.com','youtube.com','linkedin.com','vercel.com','supabase','github.com','resend','moviy-travel.uz','moviynomad4214@gmail.com']
);
insert into public.inbox_settings (id) values (1) on conflict do nothing;
alter table public.inbox_settings enable row level security;
drop policy if exists inbox_settings_admin on public.inbox_settings;
create policy inbox_settings_admin on public.inbox_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- p_msgs: [{id, thread, dir:'in'|'out', from, from_name, to, subject, body, date, attachments:[names]}]
create or replace function public.inbox_ingest(p_key text, p_channel text, p_msgs jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s public.inbox_settings; m jsonb; rid uuid; who text; nm text; added int := 0; leads int := 0; skipped int := 0; ign text;
begin
  select * into s from public.inbox_settings where id = 1;
  if s.gmail_key is null or p_key is null or p_key <> s.gmail_key then raise exception 'bad key'; end if;
  if p_channel not in ('email') then raise exception 'channel not enabled'; end if;
  for m in select * from jsonb_array_elements(coalesce(p_msgs, '[]'::jsonb)) loop
    if exists (select 1 from public.lead_messages where channel = p_channel and external_id = m->>'id') then continue; end if;
    -- the client's address: sender for incoming mail, first recipient for our replies
    who := lower(trim(both ' <>' from substring(case when m->>'dir' = 'out' then m->>'to' else m->>'from' end from '[^<\s,]+@[^>\s,]+')));
    nm := nullif(trim(both ' "' from coalesce(m->>'from_name', '')), '');
    if who is null then skipped := skipped + 1; continue; end if;
    if m->>'dir' = 'in' then
      foreach ign in array s.ignore_from loop
        if position(lower(ign) in who) > 0 then who := null; exit; end if;
      end loop;
      if who is null then skipped := skipped + 1; continue; end if;
    end if;
    -- 1) same Gmail thread  2) same e-mail on a request that is still open  3) otherwise a new lead
    select request_id into rid from public.lead_messages where channel = p_channel and thread_key = m->>'thread' and request_id is not null order by sent_at desc limit 1;
    if rid is null then
      select id into rid from public.site_requests
        where lower(coalesce(email, details->>'contact_email', '')) = who and status not in ('closed','cancelled','other','spam')
        order by created_at desc limit 1;
    end if;
    if rid is null then
      if m->>'dir' = 'out' then skipped := skipped + 1; continue; end if;   -- our own mail never creates a lead
      insert into public.site_requests (ref, kind, service, contact_name, email, phone, messenger, lang, status, message, details)
      values ('MR-' || to_char(now(), 'YY') || '-E' || upper(substr(md5(coalesce(m->>'id', random()::text)), 1, 5)),
              'service', 'partner', coalesce(nm, split_part(who, '@', 1)), null, '—', 'email', 'en', 'new',
              left(coalesce(m->>'subject', '') || E'\n\n' || coalesce(m->>'body', ''), 3000),
              jsonb_build_object('source', 'E-mail (Gmail)', 'contact_email', who, 'what', left(coalesce(nullif(m->>'subject', ''), 'E-mail orqali so''rov'), 160), 'auto', true))
      returning id into rid;
      leads := leads + 1;
    end if;
    insert into public.lead_messages (request_id, channel, direction, external_id, thread_key, from_addr, from_name, to_addr, subject, body, attachments, sent_at)
    values (rid, p_channel, case when m->>'dir' = 'out' then 'out' else 'in' end, m->>'id', m->>'thread', left(m->>'from', 300), nm, left(m->>'to', 1000),
            left(m->>'subject', 500), left(m->>'body', 20000), coalesce(m->'attachments', '[]'::jsonb),
            coalesce((m->>'date')::timestamptz, now()))
    on conflict do nothing;
    added := added + 1;
    -- a new message from the client brings a quiet lead back to the top of the board
    if m->>'dir' = 'in' then update public.site_requests set updated_at = now() where id = rid; end if;
  end loop;
  update public.inbox_settings set gmail_last = now(), gmail_count = gmail_count + added where id = 1;
  return jsonb_build_object('added', added, 'new_leads', leads, 'skipped', skipped);
end $$;
grant select, insert, update, delete on public.lead_messages to authenticated;
grant select, update on public.inbox_settings to authenticated;
revoke all on function public.inbox_ingest(text, text, jsonb) from public;
grant execute on function public.inbox_ingest(text, text, jsonb) to anon, authenticated;
select 'ok' as result;
