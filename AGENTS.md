<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Oceanic Sails - Admin Web Dashboard

Web dashboard administrasi pelabuhan perikanan **Oceanic Sails** (Bahasa Indonesia) dibangun dengan **Next.js 16.4.6** (App Router + Turbopack + `cacheComponents: true`), **React 19.3.0**, **TypeScript**, **Tailwind CSS v4**, dan **MySQL 8.4.3 (Laragon)** via `mysql2`.

## Dokumentasi Wajib (Mulai di Sini)

Seluruh dokumentasi teknis proyek berada di folder **`docs/`**. Sebelum mengubah kode, baca minimal:

- `docs/README.md` - indeks dan peta seluruh dokumen.
- `docs/03-arsitektur-aplikasi.md` - arsitektur dan alur data.
- `docs/11-konvensi-pengembangan.md` - aturan Next.js 16 / React 19 dan batasan desain.
- `docs/13-panduan-handover-ai.md` - panduan handover untuk AI.
- `docs/14-progress-dan-log-perubahan.md` - status progres fitur, kesegaran dokumentasi, dan log perubahan hidup.

Aturan dokumentasi yang mengikat:

1. **Setiap perubahan kode wajib memperbarui dokumen `docs/` yang relevan** (arsitektur, rute/halaman, API, skema database, dependensi/env, keamanan, UI/motion, konvensi) agar dokumentasi tidak usang.
2. **Setiap perubahan wajib menambah entri di Log Perubahan `docs/14-progress-dan-log-perubahan.md`** dan memperbarui matriks progres di dokumen tersebut bila status fitur/implementasi berubah.
3. Jika menemukan dokumentasi yang sudah tidak sesuai dengan kode (usang), perbaiki dokumennya dan catat sebagai `sinkronisasi dokumentasi` di log perubahan.
4. Peta "jenis perubahan -> dokumen yang wajib diperbarui" ada di `docs/14-progress-dan-log-perubahan.md`; ikuti peta tersebut.
5. Saat handover ke AI/developer lain, `docs/14-progress-dan-log-perubahan.md` adalah sumber utama untuk melacak progres dan perubahan terakhir.
6. Jangan menghapus rujukan ke folder `docs/` ini dari `AGENTS.md`.

## Commands & Environment

- **Development**: `npm run dev` (berjalan di `http://localhost:3000`)
- **Lint**: `npm run lint`
- **Production Build**: `npm run build`
- **Database Setup / Seed**: `npm run db:setup` (menjalankan `scripts/init-db.mjs` terhadap `database/oceanic_sails_admin.sql`)
- **Catatan Windows PowerShell**: Jika execution policy memblokir `npm.ps1`, jalankan lewat `cmd /c "npm run lint && npm run build"`.

## Database & Laragon Integration

- **Konfigurasi**: `.env.local` (template di `.env.example`), default Laragon MySQL:
  - `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USER=root`, `DB_PASSWORD=` (kosong), `DB_NAME=oceanic_sails_admin`
- Pastikan layanan MySQL di **Laragon** (`Start All`) sudah aktif sebelum menjalankan aplikasi.
- **Skema & Seed**: `database/oceanic_sails_admin.sql` (12 tabel):
  - `admins`, `admin_sessions`, `vessels`, `crew_accounts`, `account_documents`, `account_voyages`, `account_activity_logs`, `buoys`, `sailing_permits`, `catch_reports`, `fuel_refills`, `activity_logs`
- **Akun Login Admin Default** (password di-hash dengan `crypto.scryptSync` + salt):
  - `ADM-001` / `admin123` (Super Admin)
  - `admin` / `admin123` (Admin Pelabuhan)
- **Keamanan & Query**:
  - Gunakan helper parameterized query `queryRows` dan `execSql` di `src/lib/db.ts` (pool singleton `mysql2/promise`).
  - Gunakan `hashSecret`, `verifySecret`, `createAdminSession`, `deleteAdminSession`, dan `getSessionAdmin` di `src/lib/auth.ts` (cookie `httpOnly` `os_session`).

## Project Structure

- **Pages (`src/app/`)**:
  - `/` & `/login` -> `src/components/login-screen.tsx`
  - `/dashboard` -> `src/app/dashboard/page.tsx`
  - `/radar-kapal` -> `src/app/radar-kapal/page.tsx` (Monitoring Radar Kapal mode normal & layar penuh)
  - `/live-maps` -> `src/app/live-maps/page.tsx` (Monitoring Live Maps 4 tab + mode layar penuh per kapal & putar ulang jejak)
  - `/sos-insiden` -> `src/app/sos-insiden/page.tsx` (Monitoring SOS dan Insiden 4 tab, ekspor CSV, timer berjalan)
  - `/sos-insiden/[id]` -> `src/app/sos-insiden/[id]/page.tsx` (Detail Insiden, status penanganan 4 tahap, log live, penutupan)
  - `/sos-insiden/[id]/kirim-bantuan` -> `src/app/sos-insiden/[id]/kirim-bantuan/page.tsx` (Peta Bantuan animasi rute & pilih penerima)
  - `/manage-pelayaran` -> `src/app/manage-pelayaran/page.tsx` (Manajemen Pelayaran 3 tampilan: Tabel, Kalender 14 Hari, Per Kapal)
  - `/manage-pelayaran/buat` -> `src/app/manage-pelayaran/buat/page.tsx` (Buat Jadwal Baru 4 langkah + kalkulator modal perbekalan & peta rute)
  - `/manage-pelayaran/[id]` -> `src/app/manage-pelayaran/[id]/page.tsx` (Detail Jadwal, konfirmasi kru, kesiapan, modal & hasil pelayaran)
  - `/manage-pelayaran/[id]/kirim` -> `src/app/manage-pelayaran/[id]/kirim/page.tsx` (Kirim Penugasan + pratinjau email & modal surat lengkap)
  - `/izin-berlayar` -> `src/app/izin-berlayar/page.tsx` (Izin Berlayar: 4 KPI, kartu Perlu Diputuskan, Riwayat Pengajuan + Ekspor CSV)
  - `/izin-berlayar/[id]` -> `src/app/izin-berlayar/[id]/page.tsx` (Tinjau Pengajuan: Ringkasan, 6 Syarat, Susunan Awak, Rute, Keputusan Admin)
  - `/izin-berlayar/[id]/disetujui` -> `src/app/izin-berlayar/[id]/disetujui/page.tsx` (Izin Disetujui, QR Laik Laut, & pratinjau Aplikasi Nahkoda)
  - `/laporan-tangkapan` -> `src/app/laporan-tangkapan/page.tsx` (Laporan Tangkapan: 4 KPI, Komposisi Bulan Ini, Daftar Laporan + Ekspor CSV)
  - `/laporan-tangkapan/[id]` -> `src/app/laporan-tangkapan/[id]/page.tsx` (Detail & Verifikasi Laporan: Ringkasan, 5 Tangki AI Scan, Rekap Jenis Ikan, Pengesahan Nahkoda, transisi ke Terverifikasi)
  - `/laporan-tangkapan/[id]/perhitungan` -> `src/app/laporan-tangkapan/[id]/perhitungan/page.tsx` (Perhitungan Pajak & Retribusi interaktif: input Harga Jual Final, kalkulasi otomatis, Finalkan Perhitungan)
  - `/data-kapal` -> `src/app/data-kapal/page.tsx` (Data Kapal: 4 KPI, pencarian & filter, tampilan Kartu & Tabel + Ekspor CSV)
  - `/data-kapal/tambah` -> `src/app/data-kapal/tambah/page.tsx` (`VesselForm` mode `create` 7 bagian + pratinjau kartu & kelengkapan data live)
  - `/data-kapal/[id]` -> `src/app/data-kapal/[id]/page.tsx` (Detail Kapal 6 tab: Ringkasan, Spesifikasi Teknis, Dokumen dan Izin, Perangkat Pelacak, Riwayat Pelayaran, Awak)
  - `/data-kapal/[id]/edit` -> `src/app/data-kapal/[id]/edit/page.tsx` (`VesselForm` mode `edit` dengan No. Registrasi terkunci & panel Nonaktifkan Kapal)
  - `/mercusuar-apung` -> `src/app/mercusuar-apung/page.tsx` (Mercusuar Apung: 4 KPI, Peta Mercusuar Apung interaktif, Status Jaringan, & grid kartu 6 unit)
  - `/mercusuar-apung/tambah` -> `src/app/mercusuar-apung/tambah/page.tsx` (`BuoyForm` mode `create` 5 bagian + pemilih titik peta & pratinjau kartu live)
  - `/mercusuar-apung/[id]` -> `src/app/mercusuar-apung/[id]/page.tsx` (Detail Mercusuar 5 tab: Ringkasan, Spesifikasi, Kapal Terhubung, Riwayat Sinyal, Inspeksi dan Perawatan + Jadwalkan Inspeksi)
  - `/mercusuar-apung/[id]/edit` -> `src/app/mercusuar-apung/[id]/edit/page.tsx` (`BuoyForm` mode `edit` dengan ID unit terkunci & panel Nonaktifkan Mercusuar)
  - `/manajemen-akun` -> `src/app/manajemen-akun/page.tsx`
  - `/manajemen-akun/tambah` -> `src/app/manajemen-akun/tambah/page.tsx` (`AccountForm` mode `create`)
  - `/manajemen-akun/[id]` -> `src/app/manajemen-akun/[id]/page.tsx` (Detail Akun 5 tab)
  - `/manajemen-akun/[id]/edit` -> `src/app/manajemen-akun/[id]/edit/page.tsx` (`AccountForm` mode `edit`)
  - `/manajemen-akun/[id]/berhasil` -> `src/app/manajemen-akun/[id]/berhasil/page.tsx` (Akun Berhasil Dibuat + pratinjau & kirim email)
- **API Route Handlers (`src/app/api/`)**:
  - `GET /api/health` -> cek koneksi & versi MySQL Laragon
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - `GET|POST /api/accounts`, `PATCH|DELETE /api/accounts/[id]`
  - `GET|PATCH /api/dashboard`
- **Core UI Components (`src/components/` & `src/app/`)**:
  - `src/app/template.tsx` -> transisi lembut saat perpindahan rute (`.animate-backdrop-in`)
  - `admin-shell.tsx` -> sidebar kiri (`208px`), topbar (`52px`) dengan garis progres rute (`.animate-route-bar`), animasi pill menu aktif (`.animate-nav-pill` & `.animate-nav-indicator`), drawer mobile slide-in (`Escape` untuk tutup), tombol Keluar, avatar sesi admin, dan kontainer `<main>` penuh (`.page-stagger`, `.animate-page-enter`, `px-5 sm:px-6 py-4 sm:py-5 w-full`)
  - `brand-assets.tsx` -> `OceanicEmblem` & `OceanicWordmark`
  - `login-screen.tsx` -> layout proporsional `1920x1200` (`--s`) sesuai desain Figma dengan animasi masuk bertahap
  - `live-maps-canvas.tsx` & `live-maps-data.ts` -> renderer peta maritim SVG interaktif (overview, mini, dock, fullscreen + putar ulang jejak) & dataset kapal/mercusuar/dermaga
  - `sos-data.ts` & `sos-dispatch-map.tsx` -> dataset 9 insiden SOS, log live, daftar bantuan terdekat, & Peta Bantuan SVG dengan animasi rute penyelamatan
  - `schedule-data.ts` & `schedule-route-map.tsx` -> dataset 10 jadwal pelayaran, kalender 14 hari, kapal/nahkoda/kru, perbekalan, ilustrasi kapal, & Peta Rute Tangkap SVG
  - `permit-data.ts` -> dataset 8 pengajuan Izin Berlayar, pemeriksaan 6 syarat, susunan awak, & kode QR Laik Laut
  - `catch-report-data.ts` -> dataset 8 Laporan Tangkapan (`LTK-0031`..`LTK-0024`), komposisi bulanan, scan tangki AI, rekap jenis ikan, dan tarif pajak/retribusi
  - `vessel-data.ts` & `vessel-form.tsx` -> dataset 6 kapal terdaftar (`GT-15-0298`..`GT-30-0556`), dokumen/izin, perangkat pelacak, riwayat pelayaran, & formulir 7 bagian Tambah/Edit Kapal (termasuk unggah foto kapal lokal)
  - `buoy-data.ts`, `buoy-illustration.tsx`, & `buoy-form.tsx` -> dataset 6 mercusuar apung (`MA-01`..`MA-06`), ilustrasi SVG mercusuar, jadwal inspeksi, & formulir 5 bagian Tambah/Edit Mercusuar

## Alur Navigasi & Integrasi Antar Fitur

- **Peta Alur Utama**:
  - **Autentikasi**: `/` atau `/login` -> `/dashboard` (tombol **Keluar** di sidebar -> `/login`).
  - **Dashboard (`/dashboard`)**: kartu SOS -> `/sos-insiden/INS-0128` & `/radar-kapal`; `Kelola Mercusuar` & setiap kartu mercusuar -> `/mercusuar-apung` & `/mercusuar-apung/[id]`; `Buka Izin Berlayar` -> `/izin-berlayar`; `Buka Laporan` -> `/laporan-tangkapan`; `Log Aktivitas (Lihat Semua)` -> `/sos-insiden`; `Pengguna Aktif (Lihat Semua)` -> `/manajemen-akun`. Menu yang belum memiliki halaman khusus memakai anchor valid di `/dashboard` (`#isi-bbm`, `#keuangan`, `#aktivitas`).
  - **Manajemen Akun**: `/manajemen-akun` -> `/manajemen-akun/tambah` -> `/manajemen-akun/[id]/berhasil` -> `/manajemen-akun/[id]` <-> `/manajemen-akun/[id]/edit`.
  - **Monitoring**: `/radar-kapal` <-> `/live-maps` <-> `/sos-insiden/INS-0128`; tombol `Tangani Insiden` / `Tangani` pada Radar Kapal dan Live Maps (termasuk mode layar penuh) langsung menuju `/sos-insiden/INS-0128`; tombol `Buka Pusat SOS` -> `/sos-insiden`; `Jadwalkan Pelayaran` (tab Di Pelabuhan di Live Maps) -> `/manage-pelayaran/buat`; `Kelola` & ID mercusuar di Radar Kapal serta `Detail Unit MA-04` di Live Maps mengarah ke `/mercusuar-apung` & `/mercusuar-apung/[id]`.
  - **SOS dan Insiden**: `/sos-insiden` -> `/sos-insiden/[id]` -> `/sos-insiden/[id]/kirim-bantuan`.
  - **Pelayaran, Izin, & Tangkapan**:
    - `/manage-pelayaran` -> `/manage-pelayaran/buat` -> `/manage-pelayaran/[id]/kirim` -> `/manage-pelayaran/[id]` -> (pelayaran selesai) `/laporan-tangkapan/[reportCode]` & `/laporan-tangkapan/[reportCode]/perhitungan`.
    - `/izin-berlayar` -> `/izin-berlayar/[id]` -> `/izin-berlayar/[id]/disetujui`.
    - `/laporan-tangkapan` -> `/laporan-tangkapan/[id]` (transisi `Perlu verifikasi` -> `Terverifikasi`) -> `/laporan-tangkapan/[id]/perhitungan`.
  - **Data Master**:
    - `/data-kapal` (Kartu & Tabel) -> `/data-kapal/tambah` & `/data-kapal/[id]` <-> `/data-kapal/[id]/edit`; dari Detail Kapal juga terhubung ke `/manage-pelayaran/buat`, `/manage-pelayaran/[id]`, `/manajemen-akun`, `/live-maps`, dan `/radar-kapal`; tombol `Detail Kapal` di Live Maps dan Radar Kapal mengarah ke `/data-kapal/[id]`.
    - `/mercusuar-apung` -> `/mercusuar-apung/tambah` & `/mercusuar-apung/[id]` <-> `/mercusuar-apung/[id]/edit`; terhubung ke `/radar-kapal`, `/live-maps`, `/data-kapal/[id]` (kapal dalam jangkauan), dan `/sos-insiden/INS-0128`.
- **Aturan Penyesuaian Alur saat Menambah / Mengubah Fitur**:
  - Setiap kali halaman fitur baru dibuat (misalnya `Isi BBM`, `Data Kapal`, `Mercusuar Apung`, `Modal Operasional`, `Laporan Keuangan`, `Pengaturan`), wajib memperbarui:
    1. `NAV_GROUPS` dan union type `activeHref` di `src/components/admin-shell.tsx` (ganti anchor `/dashboard#...` ke rute baru & samakan label sidebar dengan judul halaman).
    2. Tombol/tautan terkait di `src/app/dashboard/page.tsx` dan halaman lain yang sebelumnya merujuk ke anchor `/dashboard#...` atau hanya menampilkan toast.
  - Jangan tinggalkan tombol navigasi (`Buka ...`, `Lihat Semua`, `Tangani ...`, `Pilih ...`) tanpa `<Link>` atau handler aksi yang valid.
  - Pastikan ID entitas lintas modul (`JDW-*`, `IZN-*`, `LTK-*`, `INS-*`) selalu sinkron antar file data (`schedule-data.ts`, `permit-data.ts`, `catch-report-data.ts`, `sos-data.ts`) dan tautan dinamis menggunakan field ID dari objek data, bukan hardcode yang berbeda.

## Design & Asset Constraints

- **Jangan ubah atau timpa gambar/logo asli** di `public/ui/`.
- **Jangan menambah atau menghapus elemen UI** di luar 3 desain acuan (Login, Dashboard, Manajemen Akun) kecuali diminta eksplisit oleh user.
- **Aturan rendering aset merek (`src/components/brand-assets.tsx`)**:
  - `OceanicEmblem` mode `white`: gunakan filter SVG sRGB `<feColorMatrix>` dengan ID unik (`useId()`), **jangan** gunakan CSS `brightness-0 invert` karena `logo Oceanic Sails.png` memiliki lingkaran latar putih buram di bagian dalam.
  - `OceanicWordmark`: `Oceanic Sails.png` diputar `-90deg` dengan kompensasi posisi `translate(1.17%, 1.35%)` dan `overflow-visible` agar sisi kiri huruf `O` maupun bagian bawah kata `Sails` tidak terpotong.
  - Background batik pada panel login kiri memakai `/ui/batik-login.png` berwarna biru asli pada `opacity-10` (tanpa invert putih).
- **Aturan padding & tata letak**:
  - Halaman Login menyelaraskan posisi atas emblem kiri dan kartu login kanan pada `top: 14.83%` (`178 * var(--s)`).
  - Dashboard menggunakan rasio `45fr / 55fr` untuk kartu SOS vs Cuaca dan `64fr / 36fr` untuk Log Aktivitas vs Pengguna Aktif, dengan padding kartu ringkas (`p-4` / `p-4 sm:p-5`) dan area utama melebar penuh.

- **Sistem Animasi & Motion (`src/app/globals.css`)**:
  - Menggunakan pola `antislop` (MOTION 2 / Balanced): utilitas `.animate-page-enter`, `.animate-route-bar`, `.animate-nav-pill`, `.animate-nav-indicator`, `.animate-drawer-in`, `.animate-tab-switch`, `.animate-modal-in`, `.animate-slide-in-right`, `.animate-beacon-ring`, `.animate-route-flow`, `.page-stagger`, `.stagger-grid`, dan `.card-interactive`.
  - Seluruh animasi masuk memakai `animation-fill-mode: backwards` dengan akhir `transform: none` agar tidak memecah *stacking context* elemen `fixed`/`sticky`, serta mendukung `@media (prefers-reduced-motion: reduce)` dengan transisi fade ringan.

## Next.js 16 & React 19 Conventions

- Karena `cacheComponents: true` aktif di `next.config.ts`, setiap Route Handler `GET` yang membaca database atau data dinamis wajib memanggil `await connection()` dari `next/server` agar tidak di-prerender saat build, dan komponen klien yang memakai `useParams()` di route dinamis wajib dibungkus `<Suspense fallback={...}>`.
- Jangan memanggil `usePathname()` di dalam `AdminShell` karena `AdminShell` juga dipakai di dalam `<Suspense fallback={...}>` pada route dinamis; gunakan prop deterministik (`activeHref` dan `title`) sebagai key animasi rute.
- Untuk Route Handler dinamis (seperti `src/app/api/accounts/[id]/route.ts`), gunakan tipe `RouteContext<"/api/accounts/[id]">` dan `await ctx.params`.
- Hindari memanggil helper async yang langsung memicu `setState` di dalam `useEffect` (aturan `react-hooks/set-state-in-effect` React 19); gunakan pola `fetch(...).then(...)` dengan cleanup flag `active = false`.
- Pastikan tidak ada karakter em dash pada teks UI di `src/`.
- **Guard sesi**: `src/proxy.ts` melindungi semua halaman dan API non-publik (cookie `os_session` divalidasi ke database); pengguna yang sudah login valid dan membuka `/` atau `/login` diarahkan ke `/dashboard`. Endpoint publik hanya yang terdaftar di `PUBLIC_PATHS` (`/`, `/login`, `/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`). Setiap Route Handler terproteksi wajib memanggil `getAuthenticatedAdmin()` dan mengembalikan `unauthorizedResponse()` dari `src/lib/api-auth.ts`.
- **Dokumentasi & Progress**: setiap perubahan wajib memperbarui dokumen terkait di `docs/` dan menambah entri di `docs/14-progress-dan-log-perubahan.md` (lihat bagian "Dokumentasi Wajib" di atas).
