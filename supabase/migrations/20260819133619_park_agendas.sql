-- 1. Create table for park agenda activities with soft delete support (deleted_at)
create table if not exists public.park_agendas (
  id uuid primary key,
  title text not null,
  event_date date not null,
  start_time time without time zone not null,
  end_time time without time zone not null,
  location text not null,
  organizer text not null,
  target_audience text,
  contact_person text,
  banner_url text,
  description text,
  status text default 'UPCOMING' not null check (status in ('UPCOMING', 'COMPLETED')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 2. Create indexes for high-speed date range, status, and soft delete lookups
create index if not exists idx_park_agendas_event_date on public.park_agendas (event_date desc);
create index if not exists idx_park_agendas_status on public.park_agendas (status);
create index if not exists idx_park_agendas_created_by on public.park_agendas (created_by);
create index if not exists idx_park_agendas_deleted_at on public.park_agendas (deleted_at) where deleted_at is null;

-- 3. Enable Row Level Security (RLS)
alter table public.park_agendas enable row level security;

-- 4. Grant table-level permissions to anon and authenticated roles
grant select on public.park_agendas to anon, authenticated;
grant insert, update, delete on public.park_agendas to authenticated;

-- 5. Policies for public reading (only non-deleted agendas)
drop policy if exists "Allow public read on park_agendas" on public.park_agendas;
create policy "Allow public read on park_agendas"
  on public.park_agendas for select
  to anon, authenticated using (deleted_at is null);

-- 6. Policies for admin writing (Insert, Update, Delete) based on app_metadata
drop policy if exists "Allow admin insert on park_agendas" on public.park_agendas;
create policy "Allow admin insert on park_agendas"
  on public.park_agendas for insert
  to authenticated
  with check (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Allow admin update on park_agendas" on public.park_agendas;
create policy "Allow admin update on park_agendas"
  on public.park_agendas for update
  to authenticated
  using (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Allow admin delete on park_agendas" on public.park_agendas;
create policy "Allow admin delete on park_agendas"
  on public.park_agendas for delete
  to authenticated
  using (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 7. Dummy agendas moved to supabase/seed.sql: they reference a pre-existing auth user (created_by),
--    which cannot exist yet while migrations run on a fresh database (seed runs afterwards).
