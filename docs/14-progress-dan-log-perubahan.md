# 14 - Progress dan Log Perubahan

Dokumen ini adalah **catatan hidup** (living document) untuk melacak progres implementasi fitur, kesegaran dokumentasi, dan riwayat perubahan proyek. Wajib diperbarui setiap kali ada perubahan kode, skema, rute, dependensi, atau saat dokumentasi lain sudah tidak sesuai lagi dengan kondisi aktual.

## Aturan Wajib Update

1. **Setiap perubahan yang memengaruhi arsitektur, rute, API, skema database, dependensi, env, keamanan, atau status implementasi fitur wajib memperbarui dokumen terkait di `docs/` dan menambah entri di Log Perubahan dokumen ini.**
2. **Jika dokumentasi lain ternyata usang** (kode berubah tetapi dokumen belum), perbaiki dokumen tersebut pada kesempatan yang sama lalu catat di Log Perubahan dengan label `sinkronisasi dokumentasi`.
3. **Setiap handover ke AI/developer lain** wajib membaca dokumen ini lebih dulu untuk mengetahui kondisi terbaru, lalu memverifikasi bagian yang relevan dengan kode aktual.
4. Format entri log: tanggal (`YYYY-MM-DD`), ringkasan perubahan, berkas yang diubah/diperbarui, dan status verifikasi (`lint`/`build` bila dijalankan).
5. Jangan menghapus entri lama; tambahkan entri baru di bagian paling atas daftar (urutan terbaru lebih dulu).

## Status Dokumentasi Saat Ini

| Item | Nilai |
| --- | --- |
| Terakhir diverifikasi | 2026-12-18 |
| Diverifikasi terhadap | kode di branch `main` (termasuk pembaruan `README.md` & sinkronisasi `docs/01`) |
| Cakupan dokumen | 01 sampai 14 lengkap, tautan internal valid |
| Status kesegaran | Segar (sesuai kode saat verifikasi) |
| Perintah verifikasi yang disarankan | `npm run lint`, `npm run build`, cek manual `/api/health` |

> Saat mengubah kode dan dokumen, perbarui baris "Terakhir diverifikasi", "Diverifikasi terhadap", dan "Status kesegaran" di tabel ini.

## Matriks Progres Implementasi

Legenda status: **Selesai** (UI + API + MySQL berfungsi), **Parsial** (sebagian terhubung database), **Prototipe** (UI berfungsi dengan data statis di klien), **Belum Ada** (halaman belum dibuat).

| Modul | UI | API | MySQL | Status | Dokumen acuan | Catatan |
| --- | --- | --- | --- | --- | --- | --- |
| Autentikasi Admin (login, logout, sesi) | Ada | Ada | Ada | Selesai | 06, 07, 08 | Guard rute & API aktif (proxy + `getAuthenticatedAdmin`); RBAC belum |
| Dashboard | Ada | Ada (`GET`/`PATCH /api/dashboard`) | Ada | Selesai | 03, 07, 08 | Ada data fallback lokal bila DB gagal |
| Manajemen Akun (daftar, tambah, detail, edit, berhasil) | Ada | Ada (`GET`/`POST`/`PATCH`/`DELETE`) | Ada | Selesai | 07, 08, 09 | Email/OCR/upload simulasi; tombol hapus di UI belum ada walau API tersedia |
| Radar Kapal | Ada | Parsial (sinkron mercusuar via `/api/dashboard`) | Parsial (`buoys`) | Parsial | 08, 09 | Kapal & event radar masih lokal/fallback |
| Live Maps | Ada | Belum ada | Belum ada | Prototipe | 08, 09 | Dataset `live-maps-data.ts` |
| SOS dan Insiden | Ada | Belum ada | Belum ada | Prototipe | 08, 09 | Dataset `sos-data.ts`; timer & log di memori |
| Manajemen Pelayaran | Ada | Belum ada | Belum ada | Prototipe | 08, 09 | Dataset `schedule-data.ts`; kirim penugasan simulasi |
| Izin Berlayar | Ada | Belum ada | Belum ada (tabel `sailing_permits` hanya untuk Dashboard) | Prototipe | 08, 09 | Dataset `permit-data.ts` |
| Laporan Tangkapan | Ada | Belum ada | Belum ada (tabel `catch_reports` hanya untuk Dashboard) | Prototipe | 08, 09 | Dataset `catch-report-data.ts` |
| `Data Kapal` | Ada | Belum ada | Belum ada (tabel `vessels` hanya untuk Dashboard/Radar/daftar akun) | Prototipe | 08, 09 | `VesselForm` mendukung unggah foto kapal lokal & menyimpan di store sesi klien (belum ke DB) |
| Isi BBM | Belum Ada | Belum ada | Tabel `fuel_refills` ada (Dashboard) | Belum Ada | 08 | Menu masih anchor `/dashboard#isi-bbm` |
| `Mercusuar Apung` | Ada | Belum ada | Belum ada (tabel `buoys` ada untuk Dashboard/Radar) | Prototipe | 08, 09 | UI 4 halaman lengkap + store sesi klien `buoy-data.ts` (belum simpan ke DB) |
| Modal Operasional | Belum Ada | Belum ada | Belum ada | Belum Ada | 08 | Menu masih anchor `/dashboard#keuangan` |
| Laporan Keuangan | Belum Ada | Belum ada | Belum ada | Belum Ada | 08 | Menu masih anchor `/dashboard#keuangan` |
| Pengaturan | Belum Ada | Belum ada | Belum ada | Belum Ada | 08 | Menu masih anchor `/dashboard#aktivitas` |

## Peta Perubahan ke Dokumen yang Wajib Diperbarui

| Jenis perubahan | Dokumen wajib update |
| --- | --- |
| Tambah/ubah/hapus halaman, rute, atau menu navigasi | `04`, `08`, `09` (bila komponen/data baru), `14` |
| Tambah/ubah endpoint API atau bentuk request/response | `03` (bila alur berubah), `07`, `14` |
| Tambah/ubah tabel, kolom, indeks, seed, atau `init-db.mjs` | `05`, `14` |
| Ubah dependensi, versi, konfigurasi Next/Tailwind/TS, env | `02`, `12`, `14` |
| Ubah autentikasi, sesi, cookie, atau keamanan | `06`, `14` |
| Ubah data statis, tipe data UI, atau helper | `09`, `08` (bila perilaku halaman berubah), `14` |
| Ubah warna, layout shell, animasi, atau aset merek | `10`, `14` |
| Ubah konvensi pengembangan/pantangan | `11`, `AGENTS.md`, `14` |
| Ubah status implementasi fitur (prototipe menjadi MySQL, dll.) | `01`, `03`, `08`, `13`, `14` |
| Sinkronisasi dokumen usang tanpa perubahan kode | Dokumen terkait, `14` |

## Log Perubahan

### 2026-12-18 - Pembaruan README.md & Sinkronisasi Dokumentasi Produk

- Memperbarui `README.md` root agar menjelaskan profil proyek, stack teknologi, seluruh daftar modul & rute terbaru (termasuk Izin Berlayar, Laporan Tangkapan, Data Kapal, Mercusuar Apung, guard sesi `src/proxy.ts`, dan jam topbar real-time), status implementasi MySQL vs prototipe, struktur direktori ringkas, panduan setup tim dengan Laragon, serta rujukan ke `docs/README.md` dan `AGENTS.md`.
- `sinkronisasi dokumentasi`: memperbarui `docs/01-ringkasan-produk.md` (menambahkan modul Mercusuar Apung, memperbarui keterangan unggah foto kapal/akun, serta menyelaraskan bagian Batasan yang Diketahui dengan guard sesi `src/proxy.ts` dan `src/lib/api-auth.ts`).
- Berkas diubah: `README.md`, `docs/01-ringkasan-produk.md`, `docs/14-progress-dan-log-perubahan.md`.
- Status verifikasi: perubahan dokumentasi saja (kode aplikasi tidak berubah); siap commit dan push ke `origin/main`.

### 2026-12-18 - Jam dan Tanggal Topbar Real-Time Mengikuti Waktu Lokal

- Memperbarui `src/components/admin-shell.tsx` agar waktu dan tanggal di topbar selalu mengikuti waktu saat ini pada perangkat pengguna dalam format Bahasa Indonesia (`Hari, DD Bulan YYYY · HH.MM`) dan diperbarui otomatis setiap 10 detik.
- Menggunakan `useSyncExternalStore` (`subscribeClock`, `getClockSnapshot`, `getClockServerSnapshot`) agar aman terhadap `cacheComponents: true`, bebas mismatch hidrasi, dan langsung sinkron ketika halaman dibuka maupun dibiarkan terbuka.
- Berkas diubah: `src/components/admin-shell.tsx`, `docs/09-komponen-dan-data.md`, `docs/14-progress-dan-log-perubahan.md`.
- Status verifikasi: `npm run lint` dan `npm run build` lolos (exit code `0`, 40 rute terbangun tanpa error).

### 2026-12-18 - Fitur Data Master Mercusuar Apung & Penyesuaian Alur

- Menambahkan fitur lengkap **Mercusuar Apung** (`DATA MASTER -> Mercusuar Apung`) sesuai 4 desain acuan:
  - `/mercusuar-apung` (`src/app/mercusuar-apung/page.tsx`): 4 KPI (`6 Total Mercusuar`, `4 Aktif`, `1 Tidak Ada Update`, `1 Dalam Perawatan`), pencarian & filter zona/status, Peta Mercusuar Apung interaktif, kartu Status Jaringan + peringatan `MA-04`/`MA-06`, serta grid 6 kartu unit.
  - `/mercusuar-apung/[id]` (`src/app/mercusuar-apung/[id]/page.tsx`): detail 5 tab (`Ringkasan`, `Spesifikasi`, `Kapal Terhubung`, `Riwayat Sinyal`, `Inspeksi dan Perawatan`), chart kekuatan sinyal `24 jam` / `7 hari` / `30 hari`, serta modal `+ Jadwalkan Inspeksi` yang menambah riwayat inspeksi unit.
  - `/mercusuar-apung/tambah` & `/mercusuar-apung/[id]/edit` menggunakan komponen bersama `BuoyForm` (`src/components/buoy-form.tsx`): 5 bagian bernomor termasuk pemilih titik lokasi pada peta laut mini interaktif, pratinjau kartu & kelengkapan live, serta panel `Informasi Unit` dan `Nonaktifkan Mercusuar` di mode edit.
- Menambahkan modul data `src/components/buoy-data.ts` (store sesi klien via `useSyncExternalStore`) dan ilustrasi `src/components/buoy-illustration.tsx`.
- Menyesuaikan alur navigasi antar fitur:
  - Menu sidebar `Mercusuar Apung` di `src/components/admin-shell.tsx` diarahkan ke `/mercusuar-apung`.
  - Kartu mercusuar & tautan `Kelola Mercusuar` di `src/app/dashboard/page.tsx`, tautan `Kelola` & ID mercusuar di `src/app/radar-kapal/page.tsx`, serta tautan `Detail Unit MA-04` di `src/app/live-maps/page.tsx` kini mengarah ke `/mercusuar-apung` dan `/mercusuar-apung/[id]`.
- Berkas diubah/ditambah: `src/app/mercusuar-apung/**`, `src/components/buoy-data.ts`, `src/components/buoy-illustration.tsx`, `src/components/buoy-form.tsx`, `src/components/admin-shell.tsx`, `src/app/dashboard/page.tsx`, `src/app/radar-kapal/page.tsx`, `src/app/live-maps/page.tsx`.
- Dokumen diperbarui: `AGENTS.md`, `dokumentasi.md`, `docs/04-struktur-proyek.md`, `docs/08-halaman-dan-alur-fitur.md`, `docs/09-komponen-dan-data.md`, `docs/14-progress-dan-log-perubahan.md`.
- Status verifikasi: `npm run lint` dan `npm run build` lolos (exit code `0`, 40 rute terbangun tanpa error); nol karakter em dash dan nol anchor `/dashboard#mercusuar-apung` tersisa di `src/`.

### 2026-12-18 - Unggah Foto Kapal pada Form Tambah/Edit Data Kapal

- Menambahkan fitur unggah foto kapal nyata (JPG, PNG, atau WebP, maksimal 5 MB) melalui klik pemilih berkas maupun drag-and-drop di bagian `1 · Foto dan Identitas` pada `src/components/vessel-form.tsx`, menggantikan toggle simulasi sebelumnya.
- Menampilkan pratinjau foto yang diunggah langsung pada kotak unggah (beserta nama berkas, tombol `Ganti Foto`, dan tombol `Hapus`) serta pada panel `Pratinjau Kartu Kapal` di sisi kanan.
- Menambahkan field opsional `photoUrl` serta store sesi klien berbasis `useSyncExternalStore` (`subscribeVessels`, `getVesselsSnapshot`, `getVesselsServerSnapshot`, `upsertVesselRecord`) di `src/components/vessel-data.ts` agar foto kapal dan kapal baru/perubahan dari `/data-kapal/tambah` dan `/data-kapal/[id]/edit` langsung tampil di `/data-kapal` (Kartu & Tabel) dan `/data-kapal/[id]`.
- Berkas diubah: `src/components/vessel-form.tsx`, `src/components/vessel-data.ts`, `src/app/data-kapal/page.tsx`, `src/app/data-kapal/[id]/page.tsx`, `src/app/data-kapal/[id]/edit/page.tsx`.
- Dokumen diperbarui: `docs/08-halaman-dan-alur-fitur.md`, `docs/09-komponen-dan-data.md`, `docs/14-progress-dan-log-perubahan.md`.
- Status verifikasi: `npm run lint` dan `npm run build` lolos (exit code `0`, 36 rute terbangun tanpa error); nol karakter em dash di `src/`.

### 2026-12-18 - Refresh Dashboard Tidak Terlempar ke Login Saat Database Gangguan

- Menyesuaikan `src/proxy.ts`: bila cookie `os_session` ada tetapi validasi ke database gagal karena koneksi database bermasalah, request halaman tetap dilanjutkan (tidak redirect ke `/login` saat refresh) dan request API dibalas `503` JSON; token yang benar-benar tidak valid tetap dihapus dan ditolak (`307` halaman / `401` API).
- Mencatat penyebab insiden: MySQL Laragon menerima `SHUTDOWN` dari user `root` (log `C:\laragon\data\mysql-8.4\mysqld.log`), lalu dinyalakan kembali; `/api/health` kembali `ok: true`.
- Memperbarui `docs/03-arsitektur-aplikasi.md` dan `docs/06-autentikasi-dan-keamanan.md` sesuai perilaku baru.
- Berkas diubah: `src/proxy.ts`, `docs/03-arsitektur-aplikasi.md`, `docs/06-autentikasi-dan-keamanan.md`, `docs/14-progress-dan-log-perubahan.md`.
- Status verifikasi: `npx tsc --noEmit` dan uji HTTP lokal/tunnel.

### 2026-12-18 - Guard Sesi Rute dan API (Wajib Login)

- Menambahkan `src/proxy.ts` (Proxy Next.js 16) yang memvalidasi cookie `os_session` ke database untuk semua request; halaman non-publik tanpa sesi valid diarahkan `307` ke `/login`, endpoint API non-publik mengembalikan `401`, pengguna login valid yang membuka `/` atau `/login` diarahkan ke `/dashboard`, dan cookie tidak valid dihapus. Path publik: `/`, `/login`, `/api/health`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`; matcher mengecualikan `_next/`, `ui/`, `favicon.ico`, dan gambar/ikon.
- Memisahkan validasi token sesi ke `src/lib/session-store.ts` (`getAdminBySessionToken`, `SESSION_COOKIE_NAME`, `AdminUser`) agar dipakai bersama proxy dan `src/lib/auth.ts`.
- Menambahkan `src/lib/api-auth.ts` (`getAuthenticatedAdmin`, `unauthorizedResponse`) dan memasang guard di handler `GET/POST /api/accounts`, `GET/PATCH/DELETE /api/accounts/[id]`, serta `GET/PATCH /api/dashboard`.
- Verifikasi lewat tunnel Cloudflare: tanpa cookie `/dashboard` -> `307 /login`, `/api/dashboard` & `/api/accounts` -> `401`; setelah login `200` untuk `/dashboard`, `/api/dashboard`, `/api/accounts`; `/login` dengan sesi -> `307 /dashboard`; setelah logout kembali `307`/`401`. `npm run lint` dan `npm run build` lolos.
- Memperbarui `docs/03-arsitektur-aplikasi.md`, `docs/04-struktur-proyek.md`, `docs/06-autentikasi-dan-keamanan.md`, `docs/07-referensi-api.md`, `docs/08-halaman-dan-alur-fitur.md`, `docs/11-konvensi-pengembangan.md`, `docs/13-panduan-handover-ai.md`, `docs/14-progress-dan-log-perubahan.md`, dan `AGENTS.md`.
- Berkas diubah/ditambah: `src/proxy.ts`, `src/lib/session-store.ts`, `src/lib/api-auth.ts`, `src/lib/auth.ts`, `src/app/api/accounts/route.ts`, `src/app/api/accounts/[id]/route.ts`, `src/app/api/dashboard/route.ts`, `AGENTS.md`, `docs/*`.

### 2026-12-18 - Izin Origin Cloudflare Quick Tunnel untuk WebSocket HMR

- Menambahkan `allowedDevOrigins: ["*.trycloudflare.com"]` di `next.config.ts` agar WebSocket HMR `/_next/hmr` dan aset dev bisa diakses lewat tunnel Cloudflare Quick Tunnel (sebelumnya dev server membalas `Unauthorized` sehingga cloudflared mengembalikan 502 pada upgrade WebSocket).
- Verifikasi: upgrade WebSocket lewat tunnel mengembalikan `101 Switching Protocols` setelah dev server restart otomatis; `/dashboard` tetap `200`.
- Memperbarui `docs/02-tech-stack.md` (cuplikan `next.config.ts`) dan `docs/12-panduan-setup-dan-operasional.md` (bagian Cloudflare Quick Tunnel dan baris troubleshooting).
- Berkas diubah: `next.config.ts`, `docs/02-tech-stack.md`, `docs/12-panduan-setup-dan-operasional.md`, `docs/14-progress-dan-log-perubahan.md`.
- Status verifikasi: verifikasi WebSocket via curl dan HTTP 200 `/dashboard`; `lint`/`build` belum dijalankan.

### 2026-12-18 - Pembuatan Dokumentasi Modular dan Sistem Progress

- Menambahkan folder `docs/` berisi dokumentasi modular `01` sampai `13` (ringkasan produk, tech stack, arsitektur, struktur proyek, skema database, autentikasi & keamanan, referensi API, halaman & alur fitur, komponen & data, desain UI & motion, konvensi, setup & operasional, panduan handover AI).
- Menambahkan dokumen progress ini (`14-progress-dan-log-perubahan.md`) beserta matriks progres implementasi dan peta perubahan ke dokumen.
- Memperbarui `docs/README.md` agar memuat indeks dokumen `01` sampai `14` dan aturan update dokumentasi.
- Memperbarui `docs/13-panduan-handover-ai.md` agar merujuk dokumen progress dan mewajibkan update log.
- Memperbarui `AGENTS.md` dengan bagian "Dokumentasi Wajib" yang selalu merujuk ke folder `docs/` dan dokumen progress.
- Memperbarui `README.md` root dengan tautan ke `docs/README.md`.
- Verifikasi: tautan internal `docs/*.md` valid; tidak ada perubahan kode aplikasi; `lint`/`build` tidak dijalankan karena hanya perubahan dokumentasi.

---

### Templat Entri Baru

```md
### YYYY-MM-DD - <Judul Singkat Perubahan>

- <Ringkasan perubahan kode/dokumen>
- Berkas diubah: `<path>`, `<path>`
- Dokumen diperbarui: `docs/<berkas>.md`
- Status verifikasi: `<npm run lint / npm run build / belum dijalankan>`
```
