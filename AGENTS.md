<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Oceanic Sails - Admin Web Dashboard

Web dashboard administrasi pelabuhan perikanan **Oceanic Sails** (Bahasa Indonesia) dibangun dengan **Next.js 16.4.6** (App Router + Turbopack + `cacheComponents: true`), **React 19.3.0**, **TypeScript**, **Tailwind CSS v4**, dan **MySQL 8.4.3 (Laragon)** via `mysql2`.

## Commands & Environment

- **Development**: `npm run dev` (berjalan di `http://localhost:3000`)
- **Lint**: `npm run lint`
- **Production Build**: `npm run build`
- **Database Setup / Seed**: `npm run db:setup` (menjalankan `scripts/init-db.mjs` terhadap `database/oceanic_sails_admin.sql`)
- **Docker (Web + MySQL 8.4)**: `docker compose up -d --build` (menjalankan Next.js standalone di `http://localhost:3000` dan MySQL 8.4 di port host `3307` dengan auto-import `database/oceanic_sails_admin_laragon_dump.sql`)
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
