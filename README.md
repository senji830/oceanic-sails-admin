# Oceanic Sails - Admin Web Dashboard

Dashboard web administrasi pelabuhan perikanan **Oceanic Sails** dibangun dengan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **MySQL 8.4 (Laragon)**.

## Fitur Utama

- **Otentikasi Admin (`/`, `/login`)**: Login ID Admin + Kata Sandi (`scrypt` salted hash) dengan sesi cookie `httpOnly`.
- **Dashboard Pelabuhan (`/dashboard`)**: Ringkasan SOS aktif, cuaca maritim, 4 KPI sparkline, status mercusuar apung, radar & live maps, antrean verifikasi izin/tangkapan/BBM, serta statistik keuangan.
- **Manajemen Akun (`/manajemen-akun`)**: Daftar akun Nahkoda & Kru, tambah akun baru (+ OCR KTP), detail 5 tab, edit akun, dan konfirmasi + kirim email.
- **Monitoring Radar Kapal (`/radar-kapal`)**: Mode normal & layar penuh dengan jangkauan `10-100 km`, filter layer, dan panel SOS aktif.
- **Monitoring Live Maps (`/live-maps`)**: 4 tab (`Semua`, `Berlayar`, `Peringatan`, `Di Pelabuhan`) + mode layar penuh per kapal dengan fitur *Putar ulang jejak*.
- **Monitoring SOS dan Insiden (`/sos-insiden`)**: 4 tab status, timer real-time, ekspor CSV, detail penanganan 4 tahap, log live, dan Peta Bantuan (`/kirim-bantuan`).
- **Manajemen Pelayaran (`/manage-pelayaran`)**: 3 tampilan (`Tabel`, `Kalender 14 Hari`, `Per Kapal`), buat jadwal baru 4 langkah + kalkulator modal perbekalan, detail jadwal, dan kirim penugasan + pratinjau surat lengkap.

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

- **Dokumentasi modular (arsitektur, tech stack, skema database, API, panduan handover AI):** [docs/README.md](./docs/README.md)
- **Dokumentasi ringkas:** [dokumentasi.md](./dokumentasi.md)
