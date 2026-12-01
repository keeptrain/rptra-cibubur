# PRD: Agenda (Protected & Manajemen Agenda)

> **Rules Reference**: `docs/prd-generation-rules.md`  
> **Status**: Approval

---

## 1. Background

Fitur ini dibutuhkan agar pengguna terautentikasi (_Authenticated User_ — baik warga biasa maupun pengelola/admin) dapat mengakses seluruh agenda kegiatan RPTRA Cibubur secara terpusat. Pengguna dapat menelusuri agenda melalui pencarian dan filter kategori/waktu, sedangkan administrator memiliki kewenangan penuh untuk mengelola siklus hidup agenda (CRUD).

---

## 2. Goal

- Implementasikan components yang sudah ada untuk di gunakan antara halaman **Protected Agenda** (warga) dan **Manajemen Agenda** (admin), meliputi:
  - Komponen Filter Tabs & Search/Selectors sudah ada di (`AgendaFilterTabs.tsx`, dan `AgendaFilterSearchAndSelectors.tsx`)
  - Komponen Card Item Agenda sudah ada di (`AgendaProtectedAdapted.tsx`)
  - Komponen Detail Agenda sudah ada juga
- Memberikan akses baca dan aksi partisipasi bagi User biasa, serta kontrol penuh CRUD dan konfirmasi bagi Administrator.

---

## 3. User Persona & Roles

| Role      | Deskripsi                                            | Hak Akses                                                                                                                                                        |
| --------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin** | Pengelola RPTRA dengan `app_metadata.role = "admin"` | CRUD agenda penuh, ubah status/konfirmasi, pencarian, dan filter seluruh tab (termasuk _Menunggu Persetujuan_ / _Review_).                                       |
| **User**  | Warga/pengguna terautentikasi non-admin              | Melihat seluruh agenda publik, pencarian, filter (_Total_, _Akan Datang_, _Selesai_, _Diikuti_), mencatat kehadiran (_attendance_), dan melihat detail kegiatan. |

---

## 4. Requirements

### 4.1. User (Warga)

- **REQ-USR-01**: Menampilkan daftar agenda kegiatan dengan status _UPCOMING_ dan _COMPLETED_.
- **REQ-USR-02**: Melakukan pencarian agenda berdasarkan kata kunci (judul, lokasi, penyelenggara).
- **REQ-USR-03**: Memfilter agenda berdasarkan tab: _Total Agenda_, _Akan Datang_, _Selesai_, dan _Diikuti_ (agenda yang dihadiri).
- **REQ-USR-04**: Memfilter agenda berdasarkan bulan (01–12 atau Semua) dan tahun (2025, 2026, atau Semua).
- **REQ-USR-05**: Melihat rincian/detail agenda kegiatan (waktu, lokasi, penyelenggara, deskripsi, kontak, dokumentasi).
- **REQ-USR-06**: Menandai/membatalkan kehadiran (_attendance toggle_) pada agenda _UPCOMING_.

### 4.2. Admin (Pengelola)

- **REQ-ADM-01**: Melihat seluruh agenda, termasuk agenda yang memerlukan konfirmasi status (_Menunggu Persetujuan / PENDING_).
- **REQ-ADM-02**: Membuat agenda kegiatan baru dengan validasi data wajib (judul, tanggal, jam mulai/selesai, lokasi, penyelenggara).
- **REQ-ADM-03**: Mengubah informasi agenda kegiatan yang sudah ada.
- **REQ-ADM-04**: Menghapus agenda kegiatan (_soft delete_).
- **REQ-ADM-05**: Mengubah status agenda secara langsung (_UPCOMING_ ↔ _COMPLETED_).
- **REQ-ADM-06**: Melakukan pencarian dan penyaringan agenda dengan kriteria yang sama seperti User ditambah tab khusus admin (_Pending / Review_).

### 4.3. System

- **REQ-SYS-01**: Mengamankan endpoint dan aksi mutasi agenda sehingga hanya Admin terautentikasi yang dapat melakukan Create, Update, Delete, dan Toggle Status.
- **REQ-SYS-02**: Memastikan filter query parameters (`tab`, `q`, `month`, `year`) tersinkronisasi antara URL dan server-side rendering tanpa _state mismatch_.
- **REQ-SYS-03**: Menampilkan indikator pemuatan (_Skeleton Loading_) saat data agenda sedang dimuat atau berpindah filter.
- **REQ-SYS-04**: Memvalidasi seluruh parameter input dan query sebelum melakukan eksekusi data.

---

## 5. User Flow

### 5.1. User (Warga)

```
1. User masuk ke sistem (Login) -> Membuka menu / protected-agenda
2. System menampilkan daftar agenda terdekat / sesuai filter default (tab: all)
3. User dapat:
   a. Mengetikkan kata kunci pada search bar -> System memfilter data
   b. Memilih tab (Total, Akan Datang, Selesai, Diikuti) -> System beralih filter
   c. Memilih dropdown bulan / tahun -> System memperbarui daftar
   d. Menekan tombol "Ikuti / Hadir" -> System memperbarui status kehadiran user
   e. Menekan tombol "Lihat Detail" -> System membuka halaman detail agenda
```

### 5.2. Admin

```
1. Admin masuk ke sistem -> Membuka halaman manajemen-agenda
2. System menampilkan metrik ringkasan dan daftar agenda
3. Admin dapat:
   a. Melakukan Search & Filter (termasuk tab Pending)
   b. Menekan tombol "Tambah Agenda" -> Mengisi formulir -> Simpan -> System memperbarui daftar
   c. Membuka detail agenda -> Mengubah data / status / menghapus agenda
   d. Mengonfirmasi agenda yang telah selesai lewat aksi toggle status
4. System melakukan invalidasi cache dan menampilkan data terbaru
```

---

## 6. Business Rules

1. **Otorisasi Mutasi**: Hanya pengguna dengan peran `admin` pada metadata autentikasi yang dapat membuat, mengubah, menghapus, atau mengubah status agenda.
2. **Keterbacaan Data**:
   - Warga biasa hanya melihat agenda yang aktif (tidak dihapus/bukan soft-deleted).
   - Agenda yang telah lewat jam operasional pada hari yang sama ditandai sebagai telah selesai/pending evaluasi.
3. **Format & Validasi Data Agenda**:
   - Tanggal harus berformat valid (YYYY-MM-DD).
   - Jam mulai dan jam selesai harus berformat HH:mm (24 jam) dan jam selesai tidak boleh lebih awal dari jam mulai.
   - Status agenda hanya bernilai `UPCOMING` atau `COMPLETED`.
4. **Konsistensi Filter**:
   - Nilai pencarian `q` bersifat _case-insensitive_ pada kolom judul, lokasi, dan penyelenggara.
   - Pergantian tab tetap mempertahankan parameter pencarian dan bulan/tahun yang sedang aktif.

---

## 7. Ambiguities & Assumptions (Requires Human Review)

> ⚠️ **Poin yang memerlukan konfirmasi pengguna:**

1. **Tab "Diikuti" pada Warga (`tab=followed`)**:
   - _Asumsi saat ini_: Menampilkan agenda di mana user telah menekan tombol kehadiran (_Attendance_).
   - _Pertanyaan_: Apakah status kehadiran disimpan per user di tabel relasi, atau saat ini masih berupa mockup/state sementara?
     _Jawaban_: Untuk saat ini bellum diputuskan cukup selain attendance dulu
2. **Penggabungan Route Warga & Admin**:
   - _Kondisi saat ini_: Admin di `/manajemen-agenda` (`ManagementAgendaPage.tsx`), User di `/protected-agenda` (`ProtectedAgendaPage.tsx`).
   - _Pertanyaan_: Apakah kedua halaman akan tetap di-maintain terpisah dengan _shared components_, atau nantinya akan dilebur menjadi satu halaman adaptif berdasarkan role?
   - _Jawaban_: Untuk saat ini tetap terpisah, namun menggunakan komponen yang sama.
3. **Jumlah Data per Halaman (Pagination / Limit)**:
   - _Pertanyaan_: Apakah pagination menggunakan _infinite scroll_, _Next/Prev button_, atau paginasi berbasis limit angka (1, 2, 3)?
   - _Jawaban_: Load per 10 , pakai next/prev button jangan pakai paginasi limit angka agar query optimal.

---

## 8. Existing Implementation Reference

- **Admin Management**:
  - Route: `/manajemen-agenda`
  - Page: `src/features/agenda/ManagementAgendaPage.tsx`
  - Form CRUD: `src/features/agenda/CreateAgendaPage.tsx`, `DetailAgendaPage.tsx`
- **User Protected View**:
  - Route: `/protected-agenda`
  - Page: `src/features/agenda/ProtectedAgendaPage.tsx`
- **Shared Parameters & Services**:
  - Params: `src/features/agenda/params/protectedAgendaParams.ts`, `agendaParams.ts`
  - API / Services: `src/features/agenda/api/_services.ts`, `getAgenda.ts`
  - Actions: `src/features/agenda/actions/{create,update,delete,toggleAgendaStatus}Action.ts`
