-- 2026-12-10 (founder): Telegram chats of the manager account @moviy_safina fall into the admin pipeline.
-- How: Telegram Business (needs Telegram Premium on that account) → Settings → Telegram Business → Chatbots →
-- our bot (@moviynomad_partners_bot). Telegram then sends every private chat of that account to /api/tg-bot as
-- business_message; the bot calls inbox_ingest_tg() below with its secret (same TG_DB_KEY as the partner bot).
--   client writes  → direction 'in'   (new person → new card in «Yangi lid»; known person → added to their card)
--   Safina replies → direction 'out'  (only added to an existing card, never creates a lead)

alter table public.inbox_settings add column if not exists tg_owner text;          -- @username of the connected account
alter table public.inbox_settings add column if not exists tg_connected boolean not null default false;
alter table public.inbox_settings add column if not exists tg_last timestamptz;
alter table public.inbox_settings add column if not exists tg_count int not null default 0;

-- p_msgs: [{id, chat, dir:'in'|'out', name, username, text, date, media}]
create or replace function public.inbox_ingest_tg(p_key text, p_msgs jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  m jsonb; rid uuid; uname text; nm text; added int := 0; leads int := 0; skipped int := 0;
begin
  if not public.tg_key_ok(p_key) then raise exception 'bad key'; end if;
  for m in select * from jsonb_array_elements(coalesce(p_msgs, '[]'::jsonb)) loop
    if exists (select 1 from public.lead_messages where channel = 'telegram' and external_id = m->>'id') then continue; end if;
    uname := nullif(lower(trim(both '@ ' from coalesce(m->>'username', ''))), '');
    nm := nullif(trim(coalesce(m->>'name', '')), '');
    -- 1) same chat already linked to a card  2) an open request with the same @username or Telegram id  3) new lead
    select request_id into rid from public.lead_messages
      where channel = 'telegram' and thread_key = m->>'chat' and request_id is not null
        and exists (select 1 from public.site_requests r where r.id = request_id and r.status not in ('closed','cancelled','other','spam'))
      order by sent_at desc limit 1;
    if rid is null then
      select id into rid from public.site_requests
        where status not in ('closed','cancelled','other','spam')
          and ((uname is not null and lower(trim(both '@ ' from coalesce(details->>'telegram', ''))) = uname)
               or details->>'tg_id' = m->>'chat')
        order by created_at desc limit 1;
    end if;
    if rid is null then
      if m->>'dir' = 'out' then skipped := skipped + 1; continue; end if;   -- our own reply never creates a lead
      insert into public.site_requests (ref, kind, service, contact_name, email, phone, messenger, lang, status, message, details)
      values ('MR-' || to_char(now(), 'YY') || '-T' || upper(substr(md5(coalesce(m->>'chat', '') || coalesce(m->>'id', random()::text)), 1, 5)),
              'service', 'partner', coalesce(nm, '@' || uname, 'Telegram mijoz'), null, '—', 'Telegram', 'uz', 'new',
              left(coalesce(m->>'text', ''), 3000),
              jsonb_strip_nulls(jsonb_build_object('source', 'Telegram', 'telegram', case when uname is not null then '@' || uname end,
                'tg_id', m->>'chat', 'what', left(coalesce(nullif(m->>'text', ''), 'Telegram orqali so''rov'), 160), 'auto', true)))
      returning id into rid;
      leads := leads + 1;
    end if;
    insert into public.lead_messages (request_id, channel, direction, external_id, thread_key, from_addr, from_name, body, attachments, sent_at)
    values (rid, 'telegram', case when m->>'dir' = 'out' then 'out' else 'in' end, m->>'id', m->>'chat',
            case when uname is not null then '@' || uname end, case when m->>'dir' = 'out' then 'Moviy Nomad' else nm end,
            left(coalesce(m->>'text', ''), 20000),
            case when m->>'media' is not null then jsonb_build_array(m->>'media') else '[]'::jsonb end,
            coalesce(to_timestamp((m->>'date')::bigint), now()))
    on conflict do nothing;
    added := added + 1;
    if m->>'dir' = 'in' then update public.site_requests set updated_at = now() where id = rid; end if;
  end loop;
  update public.inbox_settings set tg_last = now(), tg_count = tg_count + added where id = 1;
  return jsonb_build_object('added', added, 'new_leads', leads, 'skipped', skipped);
end $$;
revoke all on function public.inbox_ingest_tg(text, jsonb) from public;
grant execute on function public.inbox_ingest_tg(text, jsonb) to anon;

-- the bot reports when the founder connects / disconnects the business account
create or replace function public.inbox_tg_conn(p_key text, p_owner text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.tg_key_ok(p_key) then raise exception 'bad key'; end if;
  update public.inbox_settings set tg_owner = p_owner, tg_connected = p_on, tg_last = now() where id = 1;
end $$;
revoke all on function public.inbox_tg_conn(text, text, boolean) from public;
grant execute on function public.inbox_tg_conn(text, text, boolean) to anon;
select 'ok' as result;
