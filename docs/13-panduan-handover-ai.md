# 13 - Panduan Handover untuk AI

Dokumen ini ditujukan untuk AI (atau developer baru) yang melanjutkan proyek. Baca ini dan [14-progress-dan-log-perubahan.md](./14-progress-dan-log-perubahan.md) lebih dulu sebelum menyentuh kode.

> **Wajib**: setelah setiap perubahan kode/dokumen, perbarui dokumen terkait di `docs/` dan tambahkan entri di Log Perubahan pada dokumen 14 (termasuk saat hanya menyinkronkan dokumentasi yang usang). Lihat peta "Perubahan -> Dokumen yang Wajib Diperbarui" di dokumen 14.

## Model Mental Cepat

- Ini adalah **dashboard admin Next.js 16 App Router** yang **client-heavy**: hampir semua halaman adalah Client Component yang membungkus `AdminShell` dan menyimpan state di React.
- **Hanya tiga area yang benar-benar memakai MySQL**: autentikasi admin, Dashboard (baca + verifikasi izin/tangkapan/BBM), dan Manajemen Akun (CRUD penuh). Radar Kapal hanya menyinkronkan data mercusuar dari `/api/dashboard`.
- **Enam modul lain masih prototipe UI dengan data statis** di `src/components/*-data.ts`: Live Maps, SOS dan Insiden, Manajemen Pelayaran, Izin Berlayar, Laporan Tangkapan, Data Kapal. Jangan berasumsi edit di UI tersimpan.
- Database punya 12 tabel, tetapi tabel `sailing_permits`, `catch_reports`, `vessels`, `fuel_refills` belum terhubung ke halaman modulnya masing-masing (hanya dipakai Dashboard/Radar).
- Guard sesi aktif di `src/proxy.ts` (validasi cookie `os_session` ke database untuk semua halaman/API non-publik) dan guard lapis kedua di handler melalui `getAuthenticatedAdmin()` / `unauthorizedResponse()` di `src/lib/api-auth.ts`. Utang keamanan yang tersisa: RBAC per peran, rate limiting login, dan transaksi/validasi input.

## Sumber Kebenaran per Topik

| Topik | Sumber kebenaran |
| --- | --- |
| Status progres, log perubahan, kesegaran dokumen | `docs/14-progress-dan-log-perubahan.md` |
| Skema & seed database | `database/oceanic_sails_admin.sql` + `scripts/init-db.mjs` |
| Kontrak tipe akun | `src/lib/account-types.ts` |
| Helper DB & log | `src/lib/db.ts` (`queryRows`, `execSql`, `recordActivity`) |
| Auth & sesi | `src/lib/auth.ts`, `src/lib/session-store.ts`, `src/proxy.ts`, `src/app/api/auth/**`, `src/components/login-screen.tsx` |
| Guard rute & API | `src/proxy.ts` (`PUBLIC_PATHS`, matcher), `src/lib/api-auth.ts` |
| Endpoint API | `src/app/api/**/route.ts` |
| Navigasi & layout admin | `src/components/admin-shell.tsx` (`NAV_GROUPS`, union `activeHref`) |
| Daftar rute & fitur | `src/app/**/page.tsx` + dokumen `08` |
| Data statis fitur | `src/components/*-data.ts` |
| Konfigurasi Next/Tailwind | `next.config.ts`, `src/app/globals.css`, `package.json` |
| Aturan proyek | `AGENTS.md` + dokumen `11` |

## Aturan Wajib (Jangan Dilanggar)

1. Jangan ubah/timpa aset di `public/ui/`.
2. Jangan tambah/kurangi elemen UI pada 3 desain acuan (Login, Dashboard, Manajemen Akun) tanpa permintaan eksplisit.
3. Jangan pakai em dash di teks UI `src/`.
4. Route Handler `GET` yang baca DB wajib `await connection()`.
5. Komponen klien dengan `useParams()` wajib dibungkus `<Suspense>`.
6. Jangan pakai `usePathname()` di `AdminShell`.
7. Hindari `setState` sinkron di `useEffect`; pakai pola `fetch(...).then(...)` + cleanup flag.
8. Query SQL wajib parameterized (`?`), jangan interpolasi string.
9. Setiap rute/menu baru: perbarui `NAV_GROUPS` + union `activeHref` di `admin-shell.tsx` dan tautan terkait di Dashboard/halaman lain.
10. Sebelum selesai: jalankan `npm run lint` dan `npm run build` (di Windows: `cmd /c "npm run lint && npm run build"`).

## Resep Tugas Umum

### A. Menambah endpoint API baru

1. Buat `src/app/api/<fitur>/route.ts`; endpoint baru otomatis terproteksi oleh `src/proxy.ts`.
2. Tambahkan guard sesi di awal handler: `const admin = await getAuthenticatedAdmin(); if (!admin) return unauthorizedResponse();` dari `@/lib/api-auth`.
3. Jika `GET`: mulai dengan `export async function GET() { await connection(); ... }`.
4. Gunakan `queryRows<T>` / `execSql` dari `@/lib/db`; definisikan `interface Row extends RowDataPacket`.
5. Kembalikan JSON konsisten (`{ ok: true, ... }` / `{ ok: false, error }` atau `{ error }`).
6. Untuk route dinamis: `ctx: RouteContext<"/api/<fitur>/[id]">`, `const { id } = await ctx.params`.
7. Catat aksi tulis dengan `recordActivity`.
8. Documentasikan di `docs/07-referensi-api.md`.

### B. Menghubungkan halaman statis ke MySQL

Contoh: menghubungkan `/izin-berlayar` ke tabel `sailing_permits`.

1. Tentukan bentuk data UI (lihat tipe di `permit-data.ts`) dan petakan dari kolom DB.
2. Buat/perluas API (mis. `GET /api/permits` + `PATCH /api/permits/[id]`) dengan `await connection()`.
3. Di halaman klien, ganti/lengkapi state awal dengan `fetch` di `useEffect` (pola `active` flag). Pertahankan fallback lokal bila perlu.
4. Ganti aksi lokal menjadi `fetch(..., { method: "PATCH" })` lalu perbarui state dari respons.
5. Bila skema perlu kolom baru (mis. syarat, awak, rute), tambahkan di `oceanic_sails_admin.sql` dan mekanisme aman di `init-db.mjs` (pola `ensureColumns`).
6. Perbarui dokumen `01`, `05`, `07`, `08`.

### C. Menambah halaman fitur baru

1. Buat `src/app/<rute>/page.tsx` (client component dengan `AdminShell`, atau server tipis yang merender komponen klien).
2. Tentukan `title`, `activeHref` baru; tambahkan ke union `activeHref` di `AdminShell`.
3. Tambahkan item di `NAV_GROUPS`; ganti anchor `/dashboard#...` bila relevan.
4. Perbarui tombol di Dashboard/halaman terkait agar menuju rute baru.
5. Jika ada sub-route dinamis: gunakan `useParams` + `<Suspense fallback={<AdminShell ...>Memuat...</AdminShell>}>`.
6. Pastikan teks Bahasa Indonesia, tanpa em dash, konsisten dengan gaya kartu yang ada.
7. Perbarui `docs/08` dan `docs/README.md` bila perlu.

### D. Mengubah skema database

1. Edit `database/oceanic_sails_admin.sql` (CREATE TABLE atau kolom).
2. Untuk database tim yang sudah ada, tambahkan langkah idempoten di `scripts/init-db.mjs` (contoh `ensureColumns` memeriksa `INFORMATION_SCHEMA` lalu `ALTER TABLE`).
3. Bila kolom dipakai UI/API, perbarui tipe di `account-types.ts` atau tipe lokal, query `SELECT`/`INSERT`/`UPDATE`, dan mapping response.
4. Perbarui `docs/05`.

### E. Memperbaiki bug data fallback vs DB

- Dashboard dan Radar sengaja punya fallback lokal. Periksa `loadDashboard()` di `app/dashboard/page.tsx` dan `useEffect` di `app/radar-kapal/page.tsx`.
- Untuk akun, tidak ada fallback data statis: kegagalan API harus ditampilkan sebagai error/empty state.

## Utang Teknis dan Prioritas Rekomendasi

| Prioritas | Item | Lokasi | Rekomendasi |
| --- | --- | --- | --- |
| Tinggi | RBAC & rate limiting login | `src/proxy.ts`, handler API | Terapkan pembatasan peran `Super Admin` vs `Admin Pelabuhan` dan batasi percobaan login |
| Tinggi | Enam modul masih statis | Live Maps, SOS, Pelayaran, Izin, Tangkapan, Data Kapal | Hubungkan bertahap ke tabel MySQL masing-masing; tambah tabel/kolom yang kurang |
| Sedang | Tidak ada transaksi multi-tabel | `api/accounts` (POST/PATCH/DELETE) | Gunakan transaksi `db.getConnection()` |
| Sedang | Validasi input lemah | handler API | Validasi field wajib/format/enum yang ketat |
| Sedang | Data waktu berupa string tampilan | banyak kolom `VARCHAR` tanggal | Pertimbangkan migrasi ke `DATETIME`/`DATE` + format di UI |
| Sedang | `initial_password_plain` plaintext | `crew_accounts` | Evaluasi kebutuhan bisnis; enkripsi atau tampilkan sekali |
| Sedang | Email/OCR/upload simulasi | form akun & halaman berhasil | Integrasikan layanan nyata + penyimpanan file |
| Rendah | `express` & `@types/express` tidak terpakai | `package.json` | Hapus dependensi bila tidak ada rencana |
| Rendah | Tidak ada test otomatis | - | Tambah unit test helper (`auth`, `account-types`, `db`) dan e2e alur login/akun |
| Rendah | Cleanup sesi kedaluwarsa | `admin_sessions` | Job berkala atau hapus saat login |
| Rendah | Menu anchor `/dashboard#...` | `admin-shell.tsx` | Ganti dengan halaman nyata saat fitur Isi BBM, Mercusuar Apung, Keuangan, Pengaturan dibuat |
| Rendah | `dateTimeText` statis | semua halaman | Ganti dengan waktu dinamis yang aman terhadap hidrasi bila diinginkan |
| Rendah | Banyak data seed `join` tanggal teks | SQL | Pertahankan konsistensi format atau migrasi |

## Jebakan yang Sering Terjadi

- **Lupa `await connection()`** di GET route -> build gagal / data ter-prerender.
- **`useParams` tanpa Suspense** -> build gagal pada route dinamis.
- **Mengubah `AdminShell` untuk memakai `usePathname()`** -> melanggar aturan dan merusak fallback Suspense.
- **Menambah menu tanpa memperbarui union `activeHref`** -> TypeScript error karena `href` string tidak cocok dengan tipe.
- **Mengira perubahan statis tersimpan** -> hanya state React, hilang setelah refresh.
- **Mengedit `oceanic_sails_admin_laragon_dump.sql`** -> bukan sumber skema; edit `oceanic_sails_admin.sql`.
- **`npm run db:setup` di database berisi data penting** -> dapat mengembalikan baris seed ber-ID 1..N ke nilai awal. Backup dulu.
- **PowerShell execution policy** -> jalankan npm lewat `cmd /c`.
- **Karakter em dash atau encoding aneh** -> cek teks UI; pastikan UTF-8 dan hindari em dash.

## Daftar Periksa Sebelum Menyatakan Tugas Selesai

- [ ] `npm run lint` lolos.
- [ ] `npm run build` lolos (membuktikan aturan cacheComponents/Suspense terpenuhi).
- [ ] Perubahan rute/menu tercermin di `admin-shell.tsx` (bila ada).
- [ ] Tidak ada tautan/tombol mati.
- [ ] Query memakai placeholder `?`; GET handler memakai `await connection()`.
- [ ] Tidak menyentuh aset `public/ui/` tanpa izin.
- [ ] Dokumentasi di `docs/` diperbarui bila arsitektur/API/skema/rute berubah.
- [ ] Entri baru ditambahkan di Log Perubahan `docs/14-progress-dan-log-perubahan.md` dan matriks progres diperbarui bila status fitur berubah.
- [ ] Tidak commit `.env.local`.

## Glosarium ID dan Istilah

| Pola | Arti | Sumber |
| --- | --- | --- |
| `ADM-001`, `admin` | Kode admin | `admins.admin_code` |
| `555-XXX` | Kode akun Nahkoda | `crew_accounts.account_code` |
| `333-XXX` | Kode akun Kru | `crew_accounts.account_code` |
| `KPL-XXX` | Kode kapal di DB | `vessels.vessel_code` |
| `GT-XX-XXXX` | ID kapal di dataset UI statis | `vessel-data.ts` |
| `MA-01`..`MA-05` | Mercusuar apung | `buoys.code` |
| `INS-XXXX` | Insiden SOS (contoh `INS-0128`) | `sos-data.ts` |
| `JDW-XXXX` | Jadwal pelayaran (contoh `JDW-0046`) | `schedule-data.ts` |
| `IZN-XXXX` | Pengajuan izin berlayar | `permit-data.ts` |
| `LTK-XXXX` | Laporan tangkapan | `catch-report-data.ts` |
| `WPPNRI 573` | Wilayah pengelolaan perikanan (latar peta) | data UI |

## Prompt Awal yang Disarankan untuk AI Berikutnya

Contoh permintaan yang bisa langsung dipakai:

- "Baca `docs/13-panduan-handover-ai.md`, `docs/06-autentikasi-dan-keamanan.md`, dan `docs/11-konvensi-pengembangan.md`, lalu terapkan RBAC untuk peran `Super Admin` vs `Admin Pelabuhan` di handler API dan menu."
- "Hubungkan halaman `/data-kapal` ke tabel `vessels` tanpa mengubah desain kartu/tabel; tambahkan endpoint yang diperlukan dan perbarui dokumentasi."
- "Buat halaman `/isi-bbm` untuk memverifikasi `fuel_refills`, ganti menu anchor `#isi-bbm` di `AdminShell` dan tautan di Dashboard."

Selalu mulai dengan membaca dokumen ini dan `AGENTS.md`, lalu periksa file aktual sebelum mengubah apa pun.
