-- =====================================================================
-- Moviy Nomad — admin side menu (2026-11-30)
-- Simple words:
--   * admin_prefs: each staff member's own favourite sections (⭐), the same on every device.
--     Everyone sees and changes only their own row.
--   * profiles.desk / profiles.sections: which sections a manager sees in the menu.
--     desk = 'sales' | 'ops' | 'content' (default 'sales'); sections = exact list chosen by the founder
--     (empty = use the desk default). Only the founder can change them.
--   * The data itself stays protected by the existing rules (a manager still sees only own clients).
-- Run once in Supabase → SQL Editor. Safe to re-run.
-- =====================================================================

create table if not exists public.admin_prefs (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  favs       text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.admin_prefs enable row level security;
drop policy if exists admin_prefs_own on public.admin_prefs;
create policy admin_prefs_own on public.admin_prefs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.admin_prefs to authenticated;

alter table public.profiles add column if not exists desk text not null default 'sales';
alter table public.profiles drop constraint if exists profiles_desk_check;
alter table public.profiles add constraint profiles_desk_check check (desk in ('sales','ops','content'));
alter table public.profiles add column if not exists sections text[];

-- only the founder may change desk / sections (a manager cannot widen own menu)
create or replace function public.profiles_desk_guard() returns trigger
language plpgsql set search_path = public as $$   -- runs as the caller: a manager's own update is caught
begin
  if (new.desk is distinct from old.desk or new.sections is distinct from old.sections)
     and not public.is_admin() and current_user not in ('postgres','service_role','supabase_admin') then
    raise exception 'only the founder can change menu sections';
  end if;
  return new;
end $$;
drop trigger if exists profiles_desk_guard on public.profiles;
create trigger profiles_desk_guard before update on public.profiles
  for each row execute function public.profiles_desk_guard();

-- the founder sets a manager's menu (profiles update policy may be narrow, so a small function)
create or replace function public.set_staff_menu(p_user uuid, p_desk text, p_sections text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'founder only'; end if;
  update public.profiles set desk = coalesce(p_desk, 'sales'),
         sections = case when p_sections is null or cardinality(p_sections) = 0 then null else p_sections end
   where id = p_user and role = 'manager';
end $$;
grant execute on function public.set_staff_menu(uuid, text, text[]) to authenticated;

-- fast counters for the «Bugun» page
create index if not exists site_requests_status_idx on public.site_requests (status, created_at desc);
create index if not exists bookings_status_idx on public.bookings (status, created_at desc);
create index if not exists partners_status_idx on public.partners (status);
create index if not exists notify_outbox_status_idx on public.notify_outbox (status);
