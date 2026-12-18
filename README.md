# Oceanic Sails - Admin Web Dashboard

**Oceanic Sails Admin Web Dashboard** adalah aplikasi web administrasi pelabuhan perikanan berbahasa Indonesia (basis operasi contoh: Pelabuhan Perikanan Cilacap, WPPNRI 573) yang membantu **Admin Pelabuhan** dan **Super Admin** memantau armada kapal, sinyal darurat SOS, mercusuar apung, jadwal pelayaran, izin berlayar, laporan tangkapan, serta mengelola akun Nahkoda dan Kru dalam satu panel terintegrasi.

---

## Tentang Proyek & Teknologi

Aplikasi ini dibangun tanpa library UI/peta/grafik pihak ketiga (seluruh peta maritim, radar, chart sinyal, dan ilustrasi dibuat dengan SVG kustom dan utilitas Tailwind):

| Komponen | Teknologi / Versi |
| --- | --- |
| Framework | Next.js `16.4.6` (App Router, Turbopack, `cacheComponents: true`) |
| UI & Bahasa | React `19.3.0`, TypeScript `5` |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) + sistem motion di `globals.css` |
| Database | MySQL `8.4.3` (Laragon) dengan driver `mysql2` (`mysql2/promise` pool) |
| Autentikasi & Guard | Hash `crypto.scryptSync` + sesi tabel `admin_sessions` + cookie `httpOnly` `os_session` + `src/proxy.ts` & `src/lib/api-auth.ts` |

---

## Fitur Utama & Peta Rute

### 1. Utama & Autentikasi
- **Login & Guard Sesi (`/`, `/login`)**: Masuk dengan ID Admin dan Kata Sandi; seluruh rute non-publik dan endpoint API terproteksi dijaga oleh `src/proxy.ts` (halaman diarahkan `307` ke `/login`, API membalas `401`) serta avatar profil sesi aktif & jam topbar real-time mengikuti waktu lokal di `AdminShell`.
- **Dashboard (`/dashboard`)**: Kartu SOS aktif, prakiraan cuaca & tinggi gelombang, 4 KPI sparkline, status 5 mercusuar apung (`MA-01`..`MA-05`), radar & live maps mini, antrean verifikasi Izin Berlayar / Laporan Tangkapan / Isi BBM, statistik tangkapan, ringkasan keuangan, log aktivitas, dan pengguna aktif.
- **Manajemen Akun (`/manajemen-akun`)**: Daftar akun Nahkoda (`555-XXX`) dan Kru (`333-XXX`) dengan filter & ekspor CSV, **Tambah Akun** (`/tambah`, + simulasi OCR KTP & generator sandi awal), **Detail Akun** (`/[id]`, 5 tab), **Edit Akun** (`/[id]/edit`), serta halaman **Akun Berhasil Dibuat** (`/[id]/berhasil`) + pratinjau kirim email.

### 2. Monitoring
- **Radar Kapal (`/radar-kapal`)**: Peta radar interaktif (jangkauan `10-100 km`), mode layar penuh, daftar kapal/mercusuar terpantau, panel SOS aktif, status mercusuar apung, serta riwayat kejadian radar.
- **Live Maps (`/live-maps`)**: Peta maritim interaktif 4 tab (`Semua`, `Berlayar`, `Peringatan`, `Di Pelabuhan`), toggle layer (`Kapal`, `Rute`, `Zona`, `Cuaca`), mode layar penuh per kapal, dan pemutar ulang jejak rute (*playback*).
- **SOS dan Insiden (`/sos-insiden`)**: 4 tab status, timer durasi berjalan, ekspor CSV, **Detail Insiden** (`/[id]`) dengan stepper penanganan 4 tahap dan log live, serta **Kirim Bantuan** (`/[id]/kirim-bantuan`) dengan animasi rute penyelamatan dan pemilihan penerima.

### 3. Pelayaran & Tangkapan
- **Manajemen Pelayaran (`/manage-pelayaran`)**: 3 tampilan (`Tabel`, `Kalender 14 Hari`, `Per Kapal`), **Buat Jadwal Baru** (`/buat`, 4 langkah + kalkulator modal perbekalan & peta rute), **Detail Jadwal** (`/[id]`), dan **Kirim Penugasan** (`/[id]/kirim`, pratinjau email & surat lengkap).
- **Izin Berlayar (`/izin-berlayar`)**: 4 KPI, kartu antrean **Perlu Diputuskan**, riwayat pengajuan + ekspor CSV, **Tinjau Pengajuan** (`/[id]`, cek 6 syarat & susunan awak), dan **Izin Disetujui** (`/[id]/disetujui`) dengan kode QR Laik Laut & pratinjau Aplikasi Nahkoda.
- **Laporan Tangkapan (`/laporan-tangkapan`)**: 4 KPI, bar segmen **Komposisi Bulan Ini**, daftar laporan (`LTK-*`) + ekspor CSV, **Detail & Verifikasi** (`/[id]`, 5 tangki AI Scan, rekap jenis ikan, pengesahan Nahkoda), serta **Perhitungan Pajak & Retribusi** (`/[id]/perhitungan`) interaktif.

### 4. Data Master
- **Data Kapal (`/data-kapal`)**: 4 KPI, pencarian & filter, tampilan **Kartu** dan **Tabel** + ekspor CSV, **Detail Kapal** (`/[id]`, 6 tab), serta form 7 bagian **Tambah** (`/tambah`) & **Edit Kapal** (`/[id]/edit`) lengkap dengan unggah foto kapal sendiri, pratinjau kartu, dan kelengkapan data live.
- **Mercusuar Apung (`/mercusuar-apung`)**: 4 KPI, **Peta Mercusuar Apung** interaktif & panel **Status Jaringan**, grid 6 kartu unit (`MA-01`..`MA-06`), **Detail Mercusuar** (`/[id]`, 5 tab, chart kekuatan sinyal `24 jam` / `7 hari` / `30 hari`, modal **+ Jadwalkan Inspeksi**), serta form 5 bagian **Tambah** (`/tambah`) & **Edit Mercusuar** (`/[id]/edit`) dengan pemilih titik koordinat pada peta.

> **Status Data:** Fitur **Autentikasi**, **Dashboard**, **Manajemen Akun**, dan sinkronisasi mercusuar **Radar Kapal** sudah persisten ke **MySQL**. Modul **Live Maps**, **SOS dan Insiden**, **Manajemen Pelayaran**, **Izin Berlayar**, **Laporan Tangkapan**, **Data Kapal**, dan **Mercusuar Apung** saat ini berjalan sebagai prototipe klien (data statis & store sesi memori). Menu **Isi BBM**, **Modal Operasional**, **Laporan Keuangan**, dan **Pengaturan** masih mengarah ke bagian terkait di Dashboard.

---

## Struktur Direktori Ringkas

```text
.
├── AGENTS.md                  # Aturan pengembangan & peta alur untuk developer/AI
├── docs/                      # Dokumentasi teknis modular lengkap (01 s.d. 14)
├── dokumentasi.md             # Dokumentasi ringkas proyek
├── database/
│   ├── oceanic_sails_admin.sql              # Skema kanonik 12 tabel + seed awal
│   └── oceanic_sails_admin_laragon_dump.sql # Dump snapshot MySQL Laragon
├── scripts/
│   └── init-db.mjs            # Script setup & migrasi database otomatis
├── public/ui/                 # Aset logo, wordmark, batik, radar, & ikon asli
└── src/
    ├── proxy.ts               # Guard sesi halaman & endpoint API
    ├── app/                   # Halaman App Router (40 rute) & API Route Handlers (/api/*)
    ├── components/            # Komponen UI bersama, peta/ilustrasi SVG, & modul data
    └── lib/                   # Pool MySQL (db.ts), auth (auth.ts, session-store.ts, api-auth.ts), tipe akun
```

---

## Cara Memasang di Perangkat Tim (dari GitHub)

### Prasyarat
- **Git**
- **Node.js** versi `20+`
- **Laragon** (MySQL `8.x` aktif di port `3306`)

### Langkah Pemasangan
1. **Clone repository dari GitHub:**
   ```bash
   git clone https://github.com/senji830/oceanic-sails-admin.git
   cd oceanic-sails-admin
   ```
2. **Pasang dependensi proyek:**
   ```bash
   npm install
   ```
3. **Buat file konfigurasi environment lokal:**
   Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   *(Di Windows Command Prompt gunakan `copy .env.example .env.local`)*

   Isi default untuk Laragon:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=oceanic_sails_admin
   ```
4. **Nyalakan MySQL di Laragon:**
   Buka aplikasi **Laragon**, lalu klik **Start All** agar layanan MySQL berjalan di `127.0.0.1:3306`.
5. **Inisialisasi database:**
   - **Cara cepat (otomatis via script):**
     ```bash
     npm run db:setup
     ```
   - **Atau impor manual (HeidiSQL / phpMyAdmin di Laragon):**
     Impor file `database/oceanic_sails_admin_laragon_dump.sql` untuk mendapatkan seluruh 12 tabel beserta data terbaru.
6. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka aplikasi di `http://localhost:3000`.
   Cek status koneksi database di `http://localhost:3000/api/health` (harus menampilkan `{"ok":true,...}`).

---

## Akun Login Admin Default

| ID Admin | Kata Sandi | Peran |
| --- | --- | --- |
| `ADM-001` | `admin123` | Super Admin |
| `admin` | `admin123` | Admin Pelabuhan |

---

## Alur Kerja Tim (Git)

1. Sebelum mulai mengerjakan perubahan, selalu tarik update terbaru:
   ```bash
   git pull origin main
   ```
2. Jika ada perubahan dependensi (`package.json`), jalankan `npm install`.
3. Pastikan lolos pemeriksaan lint dan build sebelum commit & push:
   ```bash
   npm run lint
   npm run build
   ```
   *(Di Windows PowerShell jika terblokir execution policy, jalankan lewat `cmd /c "npm run lint && npm run build"`).*
4. Jangan pernah commit file `.env.local` (sudah diabaikan oleh `.gitignore`).
5. Setiap perubahan kode wajib memperbarui dokumen terkait di `docs/` dan mencatat entri baru di [docs/14-progress-dan-log-perubahan.md](./docs/14-progress-dan-log-perubahan.md).

---

## Pemecahan Masalah Umum

- **Error `ECONNREFUSED 127.0.0.1:3306`:**
  Pastikan aplikasi **Laragon** sudah dibuka dan layanan MySQL aktif (`Start All`).
- **Error Execution Policy di PowerShell saat menjalankan `npm`:**
  Jalankan perintah lewat `cmd /c "npm run dev"` atau `cmd /c "npm run db:setup"`.
- **Tabel belum muncul di database:**
  Jalankan ulang `npm run db:setup` atau impor `database/oceanic_sails_admin_laragon_dump.sql` di HeidiSQL/phpMyAdmin.

---

## Dokumentasi Lengkap

- **Dokumentasi teknis modular (arsitektur, tech stack, skema database, API, alur fitur, log perubahan, panduan handover):** [docs/README.md](./docs/README.md)
- **Dokumentasi ringkas:** [dokumentasi.md](./dokumentasi.md)
- **Aturan pengembangan & handover AI:** [AGENTS.md](./AGENTS.md)


## ini adalah demo
