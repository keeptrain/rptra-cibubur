-- Park Operating Hours --
insert into public.park_operating_hours (day_of_week, day_name, open_time, close_time, is_open)
values
  (0, 'Minggu', '06:00:00', '18:00:00', true),
  (1, 'Senin', '06:00:00', '18:00:00', true),
  (2, 'Selasa', '06:00:00', '18:00:00', true),
  (3, 'Rabu', '06:00:00', '18:00:00', true),
  (4, 'Kamis', '06:00:00', '18:00:00', true),
  (5, 'Jumat', '06:00:00', '18:00:00', true),
  (6, 'Sabtu', '06:00:00', '18:00:00', true)
on conflict (day_of_week) do nothing;

-- Park Agendas --
insert into public.park_agendas (
  id,
  title,
  event_date,
  start_time,
  end_time,
  location,
  organizer,
  target_audience,
  contact_person,
  banner_url,
  description,
  status,
  created_by
)
values
  (
    '019163e0-0005-7000-8000-000000000005',
    '[CONTOH SEED LOKAL] Senam Pagi Bersama',
    current_date + 7,
    '06:30:00',
    '08:00:00',
    'Lapangan Serbaguna RPTRA',
    'Pengelola RPTRA',
    'Warga Cibubur',
    '0812-3456-7890',
    null,
    'Data contoh dari supabase/seed.sql untuk pengembangan lokal.',
    'UPCOMING',
    null
  ),
  (
    '019163e0-0006-7000-8000-000000000006',
    '[CONTOH SEED LOKAL] Kerja Bakti Taman',
    current_date + 14,
    '07:00:00',
    '10:00:00',
    'Area Taman RPTRA',
    'Karang Taruna RT 05',
    'Warga Cibubur',
    '0813-9876-5432',
    null,
    'Data contoh dari supabase/seed.sql untuk pengembangan lokal.',
    'UPCOMING',
    null
  )
on conflict (id) do nothing;

-- Authentication Users Table --
insert into auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
    (
      '6ef72453-2421-41d8-8aec-a9a341d799ff',
      'authenticated',
      'authenticated',
      'admin@gmail.com',
      extensions.crypt('password123', extensions.gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"], "role": "admin"}'::jsonb,
      '{}'::jsonb,
      now(),
      now()
    ),
  (
    '8708003a-de88-426c-a8ae-32f37743c6a4',
    'authenticated',
    'authenticated',
    'remajamesjid1945@gmail.com',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  )
on conflict (id) do nothing;
