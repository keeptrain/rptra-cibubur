# Planning: Agenda (Protected & Manajemen Agenda)

> Source PRD: `docs/prd-draft.md` (Status: Approval/FINAL)
> Date: 2026-09-08
> Source of truth order: `AGENTS.md` > this document > `docs/prd-draft.md` > existing conventions > existing patterns

## 1. Scope

Implementasikan komponen yang sudah ada agar dipakai bersama oleh halaman Protected Agenda (warga) dan Manajemen Agenda (admin):

- Filter: `AgendaFilterTabs.tsx`, `AgendaFilterSearchAndSelectors.tsx` (via `AgendaFilterSection.tsx`)
- Card item: `AgendaProtectedAdapter.tsx`
- Detail: `DetailAgendaContent.tsx` (shared)
- Params: `params/protectedAgendaParams.ts` (nuqs server cache + `AgendaQueryParamsSchema` valibot)
- Service: `api/_services.ts` (`getAgendas`)
- Actions (admin only): `actions/{create,update,delete,toggleAgendaStatus}Action.ts`

Keputusan PRD yang mengikat:

- Route tetap terpisah: `/protected-agenda` (`ProtectedAgendaPage.tsx`) dan `/manajemen-agenda` (`ManagementAgendaPage.tsx`), komponen dipakai bersama.
- Tab warga: `all | upcoming | completed | followed`. Tab admin: `all | upcoming | completed | pending` (+ review bila didefinisikan).
- Attendance: cukup tombol attendance yang sudah ada (`AttendanceButton.tsx`), tidak ada desain tabel relasi baru dalam planning ini.
- Pagination: load per 10, tombol next/prev (tanpa paginasi angka).

Out of scope: tabel `profiles`/OTP (sudah dihapus, auth dikontrol Supabase), guest book, perubahan Turnstile.

## 2. Architecture Constraints (from AGENTS.md)

- Components: hanya UI + interaksi; dilarang query Supabase langsung.
- Server Actions: terima input UI → validasi → cek otorisasi → panggil service. Tanpa query langsung.
- Services: seluruh query Supabase di `features/agenda/api/`; parameter eksplisit.
- Mobile-first; Vitest dengan pola bad-path → good-path per fitur.

## 3. Tasks

### Task 1 — Kunci params & validasi query (server-first)

- **Trace**: REQ-SYS-02, REQ-SYS-04, Business Rule 4.
- **Do**:
  - Pastikan `protectedAgendaParams.ts` menjadi satu-satunya sumber: `tab` enum (`all|upcoming|completed|pending|followed`, default `all`), `q` default `""`, `month` default `""`, `year` default `""`.
  - Pastikan `AgendaQueryParamsSchema` (valibot) memvalidasi: `tab` picklist, `q` max 100, `month` `""` atau `01–12`, `year` `""` atau 4 digit.
  - `ProtectedAgendaPage` parse `searchParams` via `protectedAgendaSearchParamsCache.parse` sekali, teruskan satu object `searchParams` ke section/list (tanpa pecah manual di page).
- **Files**: `params/protectedAgendaParams.ts`, `ProtectedAgendaPage.tsx`.
- **Accept**: URL tanpa params → default `tab=all`; params invalid → error validasi yang jelas, tidak crash.
- **Tests**: unit parse default/invalid (`tab`, `month`, `year`, `q>100`).

### Task 2 — Filter tabs + search/selectors dipakai bersama

- **Trace**: REQ-USR-02/03/04, REQ-ADM-06, Business Rule 4.
- **Do**:
  - `AgendaFilterSection` hanya menerima satu object `searchParams`; breakdown di dalam: tabs hanya butuh `tab` (+ preserve `q/month/year` di href), search/selectors tidak perlu tahu `tab` selain preserve saat commit.
  - Tabs server-render (`Link`, `aria-current`), active dari `tab`; admin render tab `pending`, user render `followed`.
  - Search + month/year sebagai client `useQueryStates({q, month, year})` dengan default dari server, `shallow:false`; ganti filter tidak me-reset parameter lain.
  - Pasang section yang sama di `ProtectedAgendaPage` dan `ManagementAgendaPage` (props berbeda hanya `isAdmin` + data count bila ada).
- **Files**: `components/filter/AgendaFilterSection.tsx`, `AgendaFilterTabs.tsx`, `AgendaFilterSearchAndSelectors.tsx`.
- **Accept**: pindah tab/search/month/year mempertahankan sisa params; tidak ada blink active-tab; tidak ada `Link` di dalam `<option>`.
- **Tests**: unit href builder tabs; interaksi `useQueryStates` (set `q/month/year` preserve sisa).

### Task 3 — Daftar agenda protected (Suspense + next/prev per 10)

- **Trace**: REQ-USR-01, REQ-SYS-03.
- **Do**:
  - `ListAgendas` async server component: terima `searchParams` tervalidasi → panggil `getAgendas(searchParams, cookieStore)` → render `AgendaProtectedAdapter` per item.
  - Bungkus dengan `Suspense` ber-`key` dari serialisasi `searchParams` + `ListAgendasSkeleton`; filter section dibungkus `Suspense` terpisah agar auth tidak memblokir list.
  - Pagination next/prev, limit 10 per halaman (offset dari page state/param yang disepakati, tanpa numbered pages).
  - Count per tab dihitung dari service yang sama (bukan angka hardcode `10`).
- **Files**: `ProtectedAgendaPage.tsx`, `api/_services.ts`, `components/adapter/AgendaProtectedAdapter.tsx`, skeleton di `components/skeleton/`.
- **Accept**: ganti filter memunculkan skeleton lalu data baru; next/prev hanya memuat 10 item.
- **Tests**: service filter `tab/month/year/q` bad→good; render list kosong vs berisi.

### Task 4 — CRUD + konfirmasi admin (reuse halaman manajemen)

- **Trace**: REQ-ADM-01–06, REQ-SYS-01, Business Rules 1–3.
- **Do**:
  - Gunakan `CreateAgendaPage.tsx`/`DetailAgendaPage.tsx` + `DetailAgendaActions.tsx`/`DetailAgendaContent.tsx` yang sama; form validasi valibot (judul, eventDate YYYY-MM-DD, start/end HH:mm, end ≥ start, lokasi, organizer, status enum).
  - Action create/update/delete/toggle: cek `getUser()` + `app_metadata.role === "admin"` sebelum mutasi; soft delete; `revalidateTag("park-agendas")` (+ `heroActivities` bila hero ikut berubah) dan `revalidatePath` terkait.
  - Tab `pending` untuk agenda UPCOMING yang lewat jam (sesuai definisi `isEventTimePassed`).
- **Files**: `ManagementAgendaPage.tsx`, `CreateAgendaPage.tsx`, `DetailAgendaPage.tsx`, `actions/*`, `schemas/agendaSchema.ts`.
- **Accept**: non-admin ditolak di semua mutasi; sukses mutasi memperbarui daftar tanpa reload manual.
- **Tests**: validasi bad-path (tanggal/jam/status), auth non-admin ditolak, sukses create/update/delete/toggle.

### Task 5 — Detail agenda bersama

- **Trace**: REQ-USR-05.
- **Do**: kedua halaman memakai `DetailAgendaContent.tsx`; slot aksi berbeda (warga: attendance + lihat dokumentasi; admin: ubah/hapus/toggle).
- **Accept**: tampilan konsisten; aksi sesuai role.

## 4. Verification

- `pnpm vitest run` hijau sebelum tiap commit.
- Manual: `/protected-agenda` dan `/manajemen-agenda` — search, tiap tab, month/year, next/prev, skeleton, detail, attendance (user), CRUD + pending (admin).
