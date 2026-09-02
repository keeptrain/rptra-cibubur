# Perancangan Arsitektur: Fitur Presensi Agenda & Saran Kegiatan Tamu

## 1. Ringkasan Fitur

Dokumen ini memuat perancangan arsitektur tingkat tinggi untuk sistem partisipasi agenda kegiatan serta pengajuan saran kegiatan oleh masyarakat (guest user). Fokus utama mencakup:

1. Pencatatan kehadiran (RSVP / Ikuti) dan pembatalan kehadiran agenda bagi pengguna terotentikasi dari Dashboard Pengguna.
2. Agregasi jumlah peserta kehadiran secara efisien untuk ditampilkan pada kartu agenda (Publik, Dashboard User, dan Manajemen Admin).
3. Tampilan daftar peserta kegiatan (berdasarkan email) pada dashboard pengelola/admin.
4. Integrasi aksi pengiriman saran agenda dari guest user beserta penampilannya di dashboard manajemen admin.

---

## 2. Rincian Arsitektur & Spesifikasi Database

### A. Skema Basis Data (Supabase PostgreSQL)

1. **Tabel Kehadiran Agenda (`agenda_attendances`)**:
   - Kolom `id`: Identifier unik bertipe UUIDv7 / UUID.
   - Kolom `agenda_id`: Foreign key ke tabel `park_agendas(id)` dengan relasi CASCADE saat agenda dihapus.
   - Kolom `user_id`: Foreign key ke `auth.users(id)` dengan relasi CASCADE saat user dihapus.
   - Kolom `created_at`: Timestamp penanda waktu konfirmasi kehadiran.
   - Indeks Unik: Kombinasi `(agenda_id, user_id)` untuk memastikan satu pengguna tidak dapat mendaftar ganda pada agenda yang sama.
   - Indeks Tambahan: Index pada kolom `agenda_id` untuk mempercepat proses hitung total peserta.
   - Kebijakan RLS (Row Level Security):
     - SELECT: Publik atau terautentikasi dapat membaca data agregat/kehadiran.
     - INSERT: Pengguna terautentikasi hanya dapat mendaftarkan diri sendiri (`auth.uid() = user_id`).
     - DELETE: Pengguna terautentikasi hanya dapat membatalkan kehadirannya sendiri (`auth.uid() = user_id`).
     - SELECT Detail Admin: Pengguna dengan role admin dapat membaca relasi email pengguna yang terdaftar.

2. **Tabel Saran Kegiatan Warga (`guest_activity_suggestions`)**:
   - Kolom `id`: Identifier unik UUID.
   - Kolom `guest_contact`: Kontak pengusul (email/WhatsApp).
   - Kolom `description`: Uraian ide kegiatan.
   - Kolom `status`: Status tinjauan ide (pending, approved, rejected).
   - Kolom `created_at`: Timestamp pengajuan.
   - Kebijakan RLS:
     - INSERT: Publik/Anonim diizinkan menambahkan usulan (dapat diverifikasi captcha).
     - SELECT: Publik hanya membaca daftar saran yang disetujui/tersanitasi; Admin membaca seluruh saran lengkap.

---

## 3. Struktur Modul & Pemisahan Layer (Clean Architecture)

Sesuai standar eksekusi proyek:

- **Service Layer (`services.ts`)**: Bertanggung jawab penuh terhadap kueri database Supabase dan menerima inject parameter cookies/klien dari Server Action.
- **Server Action Layer (`[action-name].action.ts`)**: Bertanggung jawab memvalidasi payload masukan, verifikasi sesi otentikasi, orkestrasi pemanggilan service, dan pemicu invalidasi cache.

### A. Fitur Agenda (`src/features/agenda/`)

- **Service (`actions/services.ts`)**:
  - `joinAgendaAttendanceService`: Memasukkan data kehadiran pengguna ke `agenda_attendances`.
  - `leaveAgendaAttendanceService`: Menghapus data kehadiran pengguna dari `agenda_attendances`.
  - `checkUserAttendanceStatusService`: Mengecek apakah pengguna saat ini sudah terdaftar pada agenda tertentu.
  - `getAgendaAttendeesCountService`: Menghitung total kehadiran per agenda secara efisien.
  - `getAgendaAttendeesListService`: Mengambil daftar email peserta kegiatan untuk hak akses admin.
- **Server Actions**:
  - `toggleAttendance.action.ts`: Aksi beralih status antara ikuti (hadir) dan batal ikuti.
  - `getAgendaAttendees.action.ts`: Aksi admin untuk memuat daftar email partisipan.

### B. Fitur Guest Book / Usulan Kegiatan (`src/features/guest-book/`)

- **Service (`actions/services.ts`)**:
  - `createGuestActivitySuggestionService`: Menyimpan usulan ide kegiatan baru dari warga.
  - `getGuestActivitySuggestionsAdminService`: Mengambil daftar usulan untuk review admin di dashboard.
- **Server Actions**:
  - `submitGuestActivity.action.ts`: Validasi masukan guest dan pemanggilan service penyimpanan usulan.

---

## 4. Alur Interaksi Pengguna & Mobile-First UI

### A. Komponen "Agenda Terdekat" pada Dashboard Pengguna

- Menggantikan data statis/dummy dengan integrasi data agenda langsung dari basis data.
- Menampilkan indikator status apakah user sudah bergabung atau belum.
- Tombol aksi kontekstual:
  - "Ikuti" (jika belum terdaftar): Memicu aksi konfirmasi hadir.
  - "Batal Hadir" (jika sudah terdaftar): Memicu aksi pembatalan partisipasi.
- Menampilkan badge/teks counter jumlah total partisipan yang hadir.

### B. Kartu Agenda Publik & Manajemen Agenda

- Kartu agenda pada halaman publik (`/agenda`) dan halaman manajemen admin menyertakan informasi dinamis jumlah warga yang terdaftar hadir.
- Pada halaman detail manajemen admin, disediakan tab/modal daftar hadir untuk melihat email peserta yang mendaftar.

### C. Form Usulan Kegiatan Tamu

- Formulir pengajuan kegiatan tamu terhubung langsung dengan server action `submitGuestActivity`.
- Penambahan feedback status instan (loading, success banner, reset state) dengan optimasi tampilan mobile.
- Penyediaan tampilan tabel atau kartu review ide kegiatan warga pada Dashboard Admin.

---

## 5. Rangkaian Skenario Testing (Bad Path -> Good Path)

Pengujian unit menggunakan Vitest pada direktori `__tests__/unit/` di masing-masing feature secara terisolasi tanpa komponen browser (Mocking Layer):

### A. Testing Presensi Agenda (`src/features/agenda/__tests__/unit/attendance.test.ts`)

1. **Bad Path (Pengguna Belum Terotentikasi)**:
   - Skenario: Memanggil aksi ikuti/batal hadir tanpa sesi login.
   - Ekspektasi: Menolak eksekusi dengan pesan otentikasi tidak valid.
2. **Bad Path (ID Agenda Tidak Valid atau Tidak Ditemukan)**:
   - Skenario: Mengirim ID agenda kosong atau format UUID tidak sesuai.
   - Ekspektasi: Validasi gagal dan service tidak dieksekusi.
3. **Bad Path (Pendaftaran Duplikat)**:
   - Skenario: Mengirim permintaan ikuti saat user sudah tercatat hadir.
   - Ekspektasi: Mengembalikan status bahwa pengguna telah bergabung tanpa error crash basis data.
4. **Good Path (Konfirmasi Hadir Berhasil)**:
   - Skenario: Pengguna login valid mengirim permintaan ikuti agenda aktif.
   - Ekspektasi: Data tersimpan di basis data, status berubah menjadi terdaftar, dan cache revalidasi dipicu.
5. **Good Path (Batal Hadir Berhasil)**:
   - Skenario: Pengguna terdaftar mengirim permintaan batal hadir.
   - Ekspektasi: Data kehadiran terhapus, status diperbarui, dan counter peserta berkurang.

### B. Testing Usulan Agenda Tamu (`src/features/guest-book/__tests__/unit/submitGuestActivity.test.ts`)

1. **Bad Path (Kontak atau Deskripsi Kosong)**:
   - Skenario: Form dikirim tanpa nomor kontak atau deskripsi ide.
   - Ekspektasi: Validasi skema menolak data dengan rincian pesan kesalahan.
2. **Bad Path (Format Kontak Tidak Memenuhi Standar)**:
   - Skenario: Format input kontak terlalu pendek atau anomali karakter.
   - Ekspektasi: Error validasi dimunculkan pada antarmuka.
3. **Good Path (Pengajuan Ide Berhasil)**:
   - Skenario: Tamu mengisi kontak dan deskripsi kegiatan dengan format valid.
   - Ekspektasi: Data tersimpan dengan status 'pending', form ter-reset, dan notifikasi sukses ditampilkan.

---

## 6. Tahapan Eksekusi Bertahap

1. **Tahap 1**: Pembuatan berkas migrasi SQL untuk tabel `agenda_attendances` beserta aturan index dan RLS.
2. **Tahap 2**: Implementasi layer `services.ts` pada feature `agenda` untuk operasi query kehadiran.
3. **Tahap 3**: Implementasi Server Actions presensi kehadiran dan unit test logic di `src/features/agenda/__tests__/unit/`.
4. **Tahap 4**: Integrasi tombol Ikuti/Batal Hadir dan counter kehadiran pada komponen Dashboard User, Detail Agenda, dan Manajemen Agenda.
5. **Tahap 5**: Implementasi `services.ts` dan Server Actions untuk saran kegiatan tamu di `src/features/guest-book/`.
6. **Tahap 6**: Integrasi form saran kegiatan tamu dan tampilan rekap usulan pada Dashboard Admin.
