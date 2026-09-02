# Buatkan planning / issue secara high-level

## 1. Spesifikasi Teknologi

- Framework: Next.js (App Router)
- Bahasa: TypeScript
- Styling: Vanilla CSS & Tailwind CSS
- Component Library: Shadcn with Radix UI
- Database & Backend: Supabase PostgreSQL (Auth + Row Level Security)
- Package Manager: pnpm
- Testing: Vitest

---

## 2. Aturan & Standar Dokumentasi

- Setiap fitur pada bagian Planning wajib dipecah menjadi file dokumen terpisah menggunakan format penamaan `YYYY_MM_DD_HHMMSS_[feature_name].md` sebelum masuk ke tahap eksekusi.
- Setiap file dokumen hanya boleh berisi satu fitur spesifik lengkap dengan alur testing-nya untuk memastikan konteks tetap kecil dan terfokus.
- Tanpa menyertakan contoh baris kode dalam dokumen perancangan arsitektur.
- Penamaan file menggunakan format tanggal berurut seperti (`YYYY_MM_DD_HHMMSS_nama_tugas.md`).
- Struktur terbagi ke dalam tahapan yang tuntas dan mudah dipahami oleh programmer junior / cheap model dengan context parameter kecil.
- Desain Mobile-First Thinking.

## 3. Execution Rules

- Service Layer (services.ts)
  - Store all Supabase queries, database operations, and client initializations inside services.ts located in the feature's actions directory.
  - Each service function should accept the necessary parameters, including cookies from the server environment.
- Server Action Layer ([action-name].action.ts)
  - Restrict this layer strictly to handling inputs, validations, and calling the service functions, keeping it completely decoupled from Supabase or direct database logic.

---

## 4. Testing

- Folder testing contoh features/auth/**tests**/
  - Folder
    - unit : terkait logic , menggunakan vitest tanpa komponen nextjs (Mock)
- Alur testing dari bad -> good path dari setiap fitur
- Saat membuat planning / issue harus menyertakan alur testing dari fitur tersebut

## Planning

- Feature Agenda
  - Implementasi hadir untuk pengguna yang sudah login ,
    - bearti buat tabel baru untuk catat pengguna yang hadir pada agenda tertentu buat seefesien mungkin
    - harus dari dashboard pada component Agenda Terdekat untuk click ikuti / hadir
    - bisa melakukan tidak hadir / batal hadir
  - Implementasi fitur untuk menampilkan daftar pengguna yang hadir pada agenda tertentu untuk dashboard admin
    - untuk sekarang tampilin by email bearti
    - implementasikan hitung jumlah pengguna yang hadir pada agenda tertentu secara efisien untuk di tampilkan di adapter agenda pada user, manajemen agenda, dan halaman ppublic/agenda
  - Implementasi fitur saran agenda untuk guest user
    - Sekarang udah ada form dan list uinya tinggal implementasikan logic create dan tampil di dashboard admin
