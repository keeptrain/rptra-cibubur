-- Official Supabase CLI seed file.
-- Executed automatically by `supabase start` and `supabase db reset` against the
-- LOCAL database (see [db.seed] in supabase/config.toml).
-- NOT executed by `supabase db push` to a hosted project.
-- Contains development sample data only -- do not run manually against production.

-- Default regular operating hours (same defaults as the migration, idempotent).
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

-- Local seed auth users, mirroring the hosted auth.users UUIDs so foreign keys
-- (e.g. park_agendas.created_by) stay consistent locally.
-- Password for all seed users is the literal "password123" -- LOCAL DEVELOPMENT ONLY.
-- Never run this file manually against a hosted project.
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
  ),
  (
    'e1530229-4551-4b0f-851d-c7bc228a6360',
    'authenticated',
    'authenticated',
    'chefgilang2@gmail.com',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  ),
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
    '122cb613-dc7e-44c5-9a7c-12499c58e869',
    'authenticated',
    'authenticated',
    'test@gmail.com',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  ),
  (
    'e4890311-d35d-422d-81a5-0f597478619f',
    'authenticated',
    'authenticated',
    'nama@gmail.com',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  ),
  (
    '21b50e05-7cd8-437c-8d4e-c2fe0c9d7e05',
    'authenticated',
    'authenticated',
    'cgilang02@gmail.com',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now()
  )
on conflict (id) do nothing;

-- Grant the admin app_metadata role to the seed admin user.
-- Moved here from migration 20260816000002_seed_admin_role.sql: assigning a role
-- to a specific user is seed data, while the grant and RLS policy below remain
-- part of that migration because they are schema/security, not data.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where lower(email) = 'admin@gmail.com';

-- Sample agendas for local development.
-- The first two rows are seed-only examples (created_by left null: no auth user required).
-- The remaining rows were moved here from migration 20260819133619_park_agendas.sql,
-- whose dummy insert referenced a pre-existing auth user that cannot exist
-- while migrations run on a fresh database.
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
  ),
  (
    '019163e0-0001-7000-8000-000000000001',
    'Senam Sehat Lansia & Pemeriksaan Kesehatan',
    '2026-08-20',
    '06:30:00',
    '08:30:00',
    'Lapangan Serbaguna RPTRA',
    'Puskesmas & Kader PKK Cibubur',
    'Warga Lansia & Pra-Lansia Cibubur',
    '0812-3456-7890 (Ibu Siti)',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=80',
    'Senam kebugaran bersama dilanjutkan dengan pemeriksaan tekanan darah dan gula darah gratis untuk lansia.',
    'UPCOMING',
    '21b50e05-7cd8-437c-8d4e-c2fe0c9d7e05'
  ),
  (
    '019163e0-0002-7000-8000-000000000002',
    'Pelatihan Kerajinan Daur Ulang Sampah Plastik',
    '2026-08-22',
    '09:00:00',
    '11:30:00',
    'Aula Utama RPTRA',
    'Karang Taruna RT 05',
    'Pemuda & Ibu Rumah Tangga',
    '0813-9876-5432 (Bpk Ahmad)',
    null,
    'Workshop kreatif mengolah limbah plastik rumah tangga menjadi barang berguna dan bernilai jual.',
    'UPCOMING',
    '21b50e05-7cd8-437c-8d4e-c2fe0c9d7e05'
  ),
  (
    '019163e0-0003-7000-8000-000000000003',
    'Posyandu Balita & Pembagian PMT Tambahan',
    '2026-08-15',
    '08:00:00',
    '11:00:00',
    'Ruang Kesehatan RPTRA',
    'Kader Posyandu Cibubur',
    'Ibu & Balita Usia 0-5 Tahun',
    '0815-1122-3344 (Ibu Rahma)',
    null,
    'Penimbangan balita, imunisasi rutin, dan pembagian makanan tambahan bergizi untuk tumbuh kembang anak.',
    'COMPLETED',
    '21b50e05-7cd8-437c-8d4e-c2fe0c9d7e05'
  ),
  (
    '019163e0-0004-7000-8000-000000000004',
    'Lomba Mewarnai & Dongeng Anak Anak',
    '2026-08-10',
    '13:00:00',
    '15:30:00',
    'Ruang Perpustakaan RPTRA',
    'Pengelola RPTRA & Komunitas Dongeng',
    'Anak-Anak Usia TK & SD',
    '0812-9988-7766 (Pengelola RPTRA)',
    null,
    'Kegiatan edukasi anak-anak mendengarkan cerita cerita rakyat Indonesia dan kompetisi mewarnai.',
    'COMPLETED',
    '21b50e05-7cd8-437c-8d4e-c2fe0c9d7e05'
  )
on conflict (id) do nothing;
