-- 1. Create table for agenda attendances (RSVP / Ikuti)
create table if not exists public.agenda_attendances (
  id uuid primary key default gen_random_uuid(),
  agenda_id uuid not null references public.park_agendas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint uq_agenda_attendances_agenda_user unique (agenda_id, user_id)
);

-- 2. Create indexes for performance
create index if not exists idx_agenda_attendances_agenda_id on public.agenda_attendances (agenda_id);
create index if not exists idx_agenda_attendances_user_id on public.agenda_attendances (user_id);

-- 3. Enable Row Level Security (RLS)
alter table public.agenda_attendances enable row level security;

-- 4. Grant table-level permissions
grant select, insert, update, delete on public.agenda_attendances to authenticated;
grant select on public.agenda_attendances to anon;

-- 5. Policies
-- Public / authenticated users can read attendances to count participant numbers
drop policy if exists "Allow select on agenda_attendances" on public.agenda_attendances;
create policy "Allow select on agenda_attendances"
  on public.agenda_attendances for select
  to anon, authenticated
  using (true);

-- Authenticated users can insert their own attendance
drop policy if exists "Allow user insert own attendance" on public.agenda_attendances;
create policy "Allow user insert own attendance"
  on public.agenda_attendances for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Authenticated users can update their own attendance (needed for upsert)
drop policy if exists "Allow user update own attendance" on public.agenda_attendances;
create policy "Allow user update own attendance"
  on public.agenda_attendances for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Authenticated users can delete (cancel) their own attendance
drop policy if exists "Allow user delete own attendance" on public.agenda_attendances;
create policy "Allow user delete own attendance"
  on public.agenda_attendances for delete
  to authenticated
  using (auth.uid() = user_id);
