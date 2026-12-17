# 05 - Skema Database MySQL

Database: `oceanic_sails_admin` (MySQL `8.4.3`, InnoDB, `utf8mb4` / `utf8mb4_unicode_ci`).

Sumber kanonik: `database/oceanic_sails_admin.sql`.
Dump snapshot: `database/oceanic_sails_admin_laragon_dump.sql`.
Inisialisasi: `npm run db:setup` -> `scripts/init-db.mjs`.

## Daftar 12 Tabel

| No | Tabel | Fungsi |
| --- | --- | --- |
| 1 | `admins` | Akun admin panel dan hash kata sandi |
| 2 | `admin_sessions` | Token sesi login admin yang aktif |
| 3 | `vessels` | Master kapal, status pelayaran, koordinat radar |
| 4 | `crew_accounts` | Profil lengkap akun Nahkoda & Kru |
| 5 | `account_documents` | Dokumen & sertifikat per akun |
| 6 | `account_voyages` | Riwayat pelayaran per akun |
| 7 | `account_activity_logs` | Log aktivitas per akun |
| 8 | `buoys` | Mercusuar apung `MA-01`..`MA-05` |
| 9 | `sailing_permits` | Antrean izin berlayar |
| 10 | `catch_reports` | Laporan tangkapan |
| 11 | `fuel_refills` | Pengisian BBM di pelabuhan lain |
| 12 | `activity_logs` | Log aktivitas global sistem & admin |

## ERD (Relasi Logis)

```text
admins (1) ──────< (N) admin_sessions        [FK nyata: admin_sessions.admin_id -> admins.id ON DELETE CASCADE]

crew_accounts.account_code (UNIQUE) ──< account_documents.account_code       [relasi logis, tanpa FK]
                                     ──< account_voyages.account_code        [relasi logis, tanpa FK]
                                     ──< account_activity_logs.account_code   [relasi logis, tanpa FK]

vessels.name <──referensi teks──> crew_accounts.vessel_name
                               ├──> sailing_permits.vessel_name
                               ├──> catch_reports.vessel_name
                               └──> fuel_refills.vessel_name

buoys.code      -> dipakai radar & dashboard
activity_logs   -> log global lepas (tidak berelasi)
```

Hanya ada **satu foreign key fisik** di database: `admin_sessions.admin_id -> admins.id`. Relasi akun memakai `account_code` tanpa constraint; penghapusan akun dilakukan manual oleh API (`DELETE` menghapus dokumen, pelayaran, log, lalu akun).

## Detail Tabel

### 1. `admins`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `admin_code` | `VARCHAR(32)` | NO | - | UNIQUE `uq_admins_code`; login ID (mis. `ADM-001`, `admin`) |
| `full_name` | `VARCHAR(100)` | NO | - | Nama tampilan |
| `initials` | `VARCHAR(4)` | NO | `'SA'` | Inisial avatar |
| `role` | `ENUM('Super Admin','Admin Pelabuhan')` | NO | `'Admin Pelabuhan'` | Peran |
| `password_hash` | `VARCHAR(255)` | NO | - | Format `salt:scryptHex` (scrypt 64 byte) |
| `is_active` | `TINYINT(1)` | NO | `1` | Login ditolak bila 0 |
| `last_login_at` | `DATETIME` | YES | NULL | Diisi saat login sukses |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

### 2. `admin_sessions`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `token` | `CHAR(64)` | NO | - | PK; 32 byte acak hex |
| `admin_id` | `INT UNSIGNED` | NO | - | FK `fk_admin_sessions_admin` -> `admins.id` ON DELETE CASCADE |
| `remember_me` | `TINYINT(1)` | NO | `0` | Penanda ingat saya |
| `expires_at` | `DATETIME` | NO | - | 12 jam (biasa) atau 30 hari (remember me) |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

Indeks: `idx_admin_sessions_admin (admin_id)`, `idx_admin_sessions_expires (expires_at)`.

### 3. `vessels`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `vessel_code` | `VARCHAR(32)` | NO | - | UNIQUE `uq_vessels_code` (mis. `KPL-001`) |
| `name` | `VARCHAR(100)` | NO | - | UNIQUE `uq_vessels_name` |
| `status` | `ENUM('Melaut','Menunggu Izin','Bersandar','SOS')` | NO | `'Bersandar'` | Status operasional |
| `radar_sub` | `VARCHAR(100)` | YES | NULL | Label radar (mis. `SOS · 2 mnt lalu`) |
| `radar_x` | `INT` | YES | NULL | Koordinat X radar |
| `radar_y` | `INT` | YES | NULL | Koordinat Y radar |
| `is_sos` | `TINYINT(1)` | NO | `0` | Penanda SOS |
| `in_radar` | `TINYINT(1)` | NO | `0` | Tampil di radar (`GET /api/dashboard` memfilter `in_radar = 1`) |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

### 4. `crew_accounts`

Tabel terbesar; menyimpan profil Nahkoda/Kru, data KTP, kontak darurat, penugasan, dan status keamanan.

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `account_code` | `CHAR(20)` | NO | - | UNIQUE `uq_crew_accounts_code`; `555-XXX` Nahkoda, `333-XXX` Kru |
| `initials` | `VARCHAR(4)` | NO | - | Inisial avatar |
| `full_name` | `VARCHAR(100)` | NO | - | Nama lengkap |
| `role` | `ENUM('Nahkoda','Kru')` | NO | - | Peran |
| `job_title` | `VARCHAR(80)` | NO | `'Nahkoda (Kapten Kapal)'` | Jabatan |
| `vessel_name` | `VARCHAR(100)` | NO | - | Kapal yang ditugaskan |
| `contact` | `VARCHAR(30)` | NO | - | Nomor telepon |
| `email` | `VARCHAR(120)` | NO | `''` | Email |
| `nik` | `VARCHAR(32)` | NO | `''` | NIK KTP |
| `birth_place` | `VARCHAR(80)` | NO | `''` | Tempat lahir |
| `birth_date` | `VARCHAR(40)` | NO | `''` | Tanggal lahir (format teks) |
| `gender` | `VARCHAR(20)` | NO | `'Laki-laki'` | Jenis kelamin |
| `blood_type` | `VARCHAR(8)` | NO | `'O'` | Golongan darah |
| `address` | `VARCHAR(255)` | NO | `''` | Alamat |
| `village` | `VARCHAR(80)` | NO | `''` | Desa/kelurahan |
| `district` | `VARCHAR(80)` | NO | `''` | Kecamatan |
| `ktp_file_name` | `VARCHAR(120)` | NO | `''` | Nama file KTP (simulasi) |
| `ktp_verified` | `TINYINT(1)` | NO | `1` | Status verifikasi KTP |
| `photo_uploaded` | `TINYINT(1)` | NO | `0` | Penanda foto diri |
| `emergency_name` | `VARCHAR(100)` | NO | `''` | Nama kontak darurat |
| `emergency_relation` | `VARCHAR(40)` | NO | `'Istri'` | Hubungan |
| `emergency_phone` | `VARCHAR(30)` | NO | `''` | Telepon darurat |
| `joined_date` | `VARCHAR(40)` | NO | `'02 Des 2026'` | Tanggal bergabung (teks) |
| `work_status` | `VARCHAR(30)` | NO | `'Aktif'` | Status kerja |
| `pin_hash` | `VARCHAR(255)` | NO | - | Hash kata sandi awal (scrypt, format `salt:hex`) |
| `initial_password_plain` | `VARCHAR(64)` | NO | `'Os7K-4mQ9-xR2'` | Kata sandi awal tersimpan untuk ditampilkan admin |
| `password_changed` | `TINYINT(1)` | NO | `0` | Sudah ganti sandi atau belum |
| `password_changed_at` | `VARCHAR(40)` | NO | `''` | Waktu ganti sandi (teks) |
| `email_sent_at` | `VARCHAR(40)` | NO | `''` | Waktu email kredensial dikirim (teks) |
| `last_login_label` | `VARCHAR(60)` | NO | `'Belum pernah login'` | Label login terakhir |
| `status` | `ENUM('Aktif','Nonaktif')` | NO | `'Aktif'` | Status akun |
| `created_by` | `VARCHAR(80)` | NO | `'Admin Satria'` | Pembuat |
| `updated_by` | `VARCHAR(80)` | NO | `'Admin Satria'` | Pembaru |
| `updated_label` | `VARCHAR(40)` | NO | `'08 Des 2026'` | Label pembaruan |
| `voyages_completed` | `INT UNSIGNED` | NO | `0` | Jumlah pelayaran selesai |
| `crew_count_on_ship` | `INT UNSIGNED` | NO | `6` | Jumlah kru di kapal |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |
| `updated_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | - |

Indeks: `idx_crew_role_status (role, status)`.

### 5. `account_documents`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `account_code` | `VARCHAR(20)` | NO | - | Kode akun (logis ke `crew_accounts.account_code`) |
| `doc_name` | `VARCHAR(80)` | NO | - | Nama dokumen |
| `required_label` | `ENUM('Wajib','Opsional')` | NO | `'Wajib'` | Kategori |
| `doc_number` | `VARCHAR(60)` | NO | `''` | Nomor dokumen |
| `valid_until` | `VARCHAR(40)` | NO | `''` | Masa berlaku (teks) |
| `file_name` | `VARCHAR(120)` | NO | `''` | Nama file |
| `status` | `VARCHAR(30)` | NO | `'Menyusul'` | `Lengkap`, `Berakhir 40 hari`, `Menyusul`, `Opsional` |

Indeks: `idx_account_docs_code (account_code)`.

### 6. `account_voyages`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `account_code` | `VARCHAR(20)` | NO | - | Kode akun |
| `depart_date` | `VARCHAR(40)` | NO | - | Tanggal berangkat (teks) |
| `vessel_name` | `VARCHAR(100)` | NO | - | Nama kapal |
| `duration_label` | `VARCHAR(30)` | NO | - | Durasi (mis. `9 hari`) |
| `catch_label` | `VARCHAR(30)` | NO | - | Hasil tangkapan (mis. `1,8 ton`) |
| `status` | `ENUM('Sedang berlayar','Selesai')` | NO | `'Selesai'` | Status |

Indeks: `idx_account_voyages_code (account_code)`.

### 7. `account_activity_logs`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `account_code` | `VARCHAR(20)` | NO | - | Kode akun |
| `title` | `VARCHAR(160)` | NO | - | Deskripsi aktivitas |
| `time_label` | `VARCHAR(60)` | NO | - | Waktu tampilan (teks) |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

Indeks: `idx_account_logs_code (account_code)`.

### 8. `buoys`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `code` | `VARCHAR(16)` | NO | - | PK (`MA-01`..`MA-05`) |
| `location` | `VARCHAR(100)` | NO | - | Lokasi |
| `is_active` | `TINYINT(1)` | NO | `1` | Aktif/offline |
| `last_seen_label` | `VARCHAR(20)` | NO | - | Label terakhir terlihat (mis. `19.18`) |
| `signal_bars` | `TINYINT UNSIGNED` | NO | `4` | Kekuatan sinyal 1-4 |
| `radar_x` | `INT` | NO | - | Koordinat X radar |
| `radar_y` | `INT` | NO | - | Koordinat Y radar |

### 9. `sailing_permits`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `vessel_name` | `VARCHAR(100)` | NO | - | Nama kapal |
| `detail` | `VARCHAR(100)` | NO | - | Ringkasan (mis. `100 L · 6 kru`) |
| `submitted_label` | `VARCHAR(60)` | NO | - | Waktu pengajuan (teks) |
| `status` | `ENUM('Menunggu','Disetujui','Ditolak')` | NO | `'Menunggu'` | Status |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

### 10. `catch_reports`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `vessel_name` | `VARCHAR(100)` | NO | - | Nama kapal |
| `detail` | `VARCHAR(100)` | NO | - | Ringkasan (mis. `124 kg · 3 tangki`) |
| `submitted_label` | `VARCHAR(60)` | NO | - | Waktu kirim (teks) |
| `status` | `ENUM('Tercatat','Perlu koreksi','Terverifikasi')` | NO | `'Tercatat'` | Status |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

### 11. `fuel_refills`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `vessel_name` | `VARCHAR(100)` | NO | - | Nama kapal |
| `port_name` | `VARCHAR(100)` | NO | - | Pelabuhan pengisian |
| `volume_label` | `VARCHAR(40)` | NO | - | Volume (mis. `500 L`) |
| `price_label` | `VARCHAR(40)` | NO | - | Harga (mis. `Rp 3,4 jt`) |
| `proof_status` | `VARCHAR(30)` | NO | `'Ada'` | Status bukti |
| `date_label` | `VARCHAR(60)` | NO | - | Tanggal (teks) |
| `status` | `ENUM('Perlu verifikasi','Terverifikasi')` | NO | `'Perlu verifikasi'` | Status verifikasi |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

### 12. `activity_logs`

| Kolom | Tipe | Null | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | NO | AUTO_INCREMENT | PK |
| `time_label` | `VARCHAR(20)` | NO | - | Jam format `HH.MM` dari `formatTimeLabel()` |
| `actor` | `VARCHAR(80)` | NO | - | Pelaku (mis. `Admin`, nama admin) |
| `activity` | `VARCHAR(255)` | NO | - | Deskripsi |
| `category` | `VARCHAR(30)` | NO | - | `Login`, `Akun`, `Izin`, `Laporan`, `BBM`, `SOS`, `Sinyal`, dll. |
| `created_at` | `TIMESTAMP` | NO | `CURRENT_TIMESTAMP` | - |

## Seed Data Awal (`oceanic_sails_admin.sql`)

| Tabel | Jumlah baris seed | Keterangan |
| --- | --- | --- |
| `admins` | 2 | `ADM-001` / `admin123` (Super Admin), `admin` / `admin123` (Admin Pelabuhan) |
| `vessels` | 9 | `KPL-001`..`KPL-009`; 3 kapal `in_radar=1` (`KM Samudra Jaya` SOS, `KM Bahari 07`, `KM Mutiara`) |
| `crew_accounts` | 24 | 8 Nahkoda (`555-001`..`555-008`) dan 16 Kru (`333-001`..`333-016`) |
| `buoys` | 5 | `MA-01`..`MA-05`; `MA-04` offline |
| `sailing_permits` | 4 | status awal semua `Menunggu` (kecuali dump) |
| `catch_reports` | 4 | campuran `Tercatat` / `Perlu koreksi` |
| `fuel_refills` | 4 | 1 `Perlu verifikasi`, 3 `Terverifikasi` |
| `activity_logs` | 6 | aktivitas contoh |
| `account_documents` | 5 | Hanya untuk `555-001`, di-seed oleh `init-db.mjs` |
| `account_voyages` | 5 | Hanya untuk `555-001`, di-seed oleh `init-db.mjs` |
| `account_activity_logs` | 5 | Hanya untuk `555-001`, di-seed oleh `init-db.mjs` |

Admin seed memakai hash scrypt yang sudah dihitung untuk kata sandi `admin123`.

## Skrip Inisialisasi (`scripts/init-db.mjs`)

Langkah `npm run db:setup`:

1. Membaca `.env.local` manual (fallback default Laragon).
2. Membaca dan mengeksekusi seluruh `database/oceanic_sails_admin.sql` dengan `multipleStatements: true`.
3. `changeUser({ database: dbName })`.
4. `ensureColumns`: memeriksa `INFORMATION_SCHEMA.COLUMNS` tabel `crew_accounts` dan menambahkan kolom profil yang belum ada (daftar `CREW_EXTRA_COLUMNS`). Semua kolom tersebut sudah ada di skema SQL; fungsi ini menjaga kompatibilitas database lama.
5. `seedRichProfiles`:
   - Melengkapi profil `555-001` (Budi Santoso) dengan data KTP, kontak darurat, dan metrik sesuai desain.
   - Mengisi default email/nik/profil untuk akun lain yang kosong.
   - Menyisipkan dokumen, pelayaran, dan log untuk `555-001` bila belum ada.

> Catatan: `init-db.mjs` bersifat idempoten untuk sebagian besar langkah (CREATE TABLE IF NOT EXISTS, INSERT IGNORE, pengecekan COUNT), tetapi `sailing_permits`, `catch_reports`, `fuel_refills`, dan `activity_logs` di SQL memakai `ON DUPLICATE KEY UPDATE` dengan ID eksplisit sehingga akan mengembalikan baris ber-ID 1..N ke nilai seed.

## Perbedaan dengan Dump Laragon

`database/oceanic_sails_admin_laragon_dump.sql` adalah hasil `mysqldump` dari database live (15-16 Des 2026), berisi skema yang sama plus data nyata: sesi login, log aktivitas aktual, perubahan status izin/BBM, kata sandi akun yang sudah direset. Gunakan dump ini hanya untuk mereplikasi kondisi data tim, bukan sebagai sumber skema. Skema kanonik tetap `oceanic_sails_admin.sql`.

## Aturan Query di Aplikasi

- Seluruh query memakai placeholder `?` lewat `db.execute(sql, params)` (`queryRows` / `execSql`).
- Kolom tanggal/waktu tampilan banyak disimpan sebagai `VARCHAR` berformat Indonesia (mis. `Hari ini 15.30`, `08 Des 2026`), bukan `DATETIME`. `DATETIME`/`TIMESTAMP` dipakai untuk `created_at`, `updated_at`, `expires_at`, `last_login_at`.
- Nilai boolean MySQL (`TINYINT(1)`) dikonversi ke boolean JS di Route Handler.
- Tidak ada transaksi eksplisit (`BEGIN/COMMIT`); operasi multi-tabel berjalan per statement. Untuk fitur baru yang butuh atomisitas, gunakan `db.getConnection()` + transaksi.
