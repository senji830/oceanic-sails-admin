# Oceanic Sails - Admin Web Dashboard

Dashboard web administrasi pelabuhan perikanan **Oceanic Sails** dibangun dengan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, dan **MySQL 8.4**.

## Fitur Utama

- **Otentikasi Admin (`/`, `/login`)**: Login ID Admin + Kata Sandi (`scrypt` salted hash) dengan sesi cookie `httpOnly`.
- **Dashboard Pelabuhan (`/dashboard`)**: Ringkasan SOS aktif, cuaca maritim, 4 KPI sparkline, status mercusuar apung, radar & live maps, antrean verifikasi izin/tangkapan/BBM, serta statistik keuangan.
- **Manajemen Akun (`/manajemen-akun`)**: Daftar akun Nahkoda & Kru, tambah akun baru (+ OCR KTP), detail 5 tab, edit akun, dan konfirmasi + kirim email.
- **Monitoring Radar Kapal (`/radar-kapal`)**: Mode normal & layar penuh dengan jangkauan `10-100 km`, filter layer, dan panel SOS aktif.
- **Monitoring Live Maps (`/live-maps`)**: 4 tab (`Semua`, `Berlayar`, `Peringatan`, `Di Pelabuhan`) + mode layar penuh per kapal dengan fitur *Putar ulang jejak*.
- **Monitoring SOS dan Insiden (`/sos-insiden`)**: 4 tab status, timer real-time, ekspor CSV, detail penanganan 4 tahap, log live, dan Peta Bantuan (`/kirim-bantuan`).
- **Manajemen Pelayaran (`/manage-pelayaran`)**: 3 tampilan (`Tabel`, `Kalender 14 Hari`, `Per Kapal`), buat jadwal baru 4 langkah + kalkulator modal perbekalan, detail jadwal, dan kirim penugasan + pratinjau surat lengkap.

---

## Cara Memasang di Perangkat Tim

Pilih salah satu dari dua cara di bawah ini. **Cara 1 (Docker)** sangat direkomendasikan agar seluruh tim memakai versi Node.js dan MySQL yang sama persis tanpa instalasi manual.

### Cara 1: Menggunakan Docker (Direkomendasikan)

#### Prasyarat
- **Git**
- **Docker Desktop** (pastikan sudah terpasang dan sedang menyala)

#### Langkah Pemasangan
1. **Clone repository GitHub:**
   ```bash
   git clone https://github.com/senji830/oceanic-sails-admin.git
   cd oceanic-sails-admin
   ```
2. **Bangun dan jalankan container (Web + MySQL 8.4):**
   ```bash
   docker compose up -d --build
   ```
   Perintah ini otomatis:
   - Membangun aplikasi Next.js (`oceanic-sails-web`) di port `3000`.
   - Menjalankan database MySQL `8.4` (`oceanic-sails-mysql`) di port host `3307` (tidak bentrok dengan Laragon/XAMPP di `3306`).
   - Mengimpor seluruh 12 tabel dan data awal dari `database/oceanic_sails_admin_laragon_dump.sql`.
3. **Buka aplikasi di browser:**
   - Aplikasi: `http://localhost:3000`
   - Cek koneksi database: `http://localhost:3000/api/health` (harus mengembalikan `{"ok":true,...}`)

#### Perintah Docker untuk Sehari-hari
```bash
# Cek status container
docker compose ps

# Lihat log aplikasi & database
docker compose logs -f

# Hentikan container (data database tetap tersimpan)
docker compose down

# Update aplikasi setelah git pull
git pull origin main
docker compose up -d --build

# Reset ulang database ke kondisi dump awal di GitHub
docker compose down -v
docker compose up -d --build
```

---

### Cara 2: Tanpa Docker (Node.js + Laragon MySQL)

Cocok untuk pengembangan lokal langsung dengan hot-reload (`npm run dev`).

#### Prasyarat
- **Node.js** versi `20+`
- **Laragon** (MySQL `8.x` aktif di port `3306`)

#### Langkah Pemasangan
1. **Clone repository dan pasang dependensi:**
   ```bash
   git clone https://github.com/senji830/oceanic-sails-admin.git
   cd oceanic-sails-admin
   npm install
   ```
2. **Buat file environment lokal:**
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
3. **Nyalakan MySQL di Laragon:**
   Buka **Laragon** lalu klik **Start All**.
4. **Inisialisasi database:**
   ```bash
   npm run db:setup
   ```
   *(Atau impor manual file `database/oceanic_sails_admin_laragon_dump.sql` melalui HeidiSQL / phpMyAdmin).*
5. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

---

## Akun Login Admin Default

| ID Admin | Kata Sandi | Peran |
| --- | --- | --- |
| `ADM-001` | `admin123` | Super Admin |
| `admin` | `admin123` | Admin Pelabuhan |

---

## Alur Kerja Tim (Git)

1. Sebelum mulai mengedit kode, selalu ambil perubahan terbaru:
   ```bash
   git pull origin main
   ```
2. Pastikan lolos pemeriksaan lint dan build sebelum commit:
   ```bash
   npm run lint
   npm run build
   ```
   *(Di Windows PowerShell jika muncul error execution policy, jalankan lewat `cmd /c "npm run lint && npm run build"`).*
3. Jangan pernah commit file `.env.local` (sudah diabaikan oleh `.gitignore`).

---

## Pemecahan Masalah Umum

- **Error `port 3000 is already allocated` saat `docker compose up`:**
  Hentikan server `npm run dev` yang sedang berjalan, atau jalankan Docker di port lain:
  ```bash
  APP_PORT=3001 docker compose up -d
  ```
- **Docker tidak bisa dijalankan (`cannot connect to the Docker daemon`):**
  Pastikan aplikasi **Docker Desktop** sudah dibuka dan statusnya *Engine running*.
- **Error `ECONNREFUSED 127.0.0.1:3306` saat memakai Cara 2 (Laragon):**
  Pastikan layanan MySQL di Laragon sudah menyala (`Start All`).

---

## Dokumentasi Lengkap

Untuk detail arsitektur, skema 12 tabel MySQL, dan daftar endpoint API, lihat [dokumentasi.md](./dokumentasi.md).
