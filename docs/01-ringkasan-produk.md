# 01 - Ringkasan Produk

## Identitas Aplikasi

| Item | Nilai |
| --- | --- |
| Nama | Oceanic Sails - Admin Web Dashboard |
| Package | `oceanic-sails-admin` (`package.json`) |
| Domain | Administrasi pelabuhan perikanan |
| Bahasa UI | Bahasa Indonesia |
| Basis operasi | Pelabuhan Perikanan Cilacap (data contoh: perairan selatan Cilacap, WPPNRI 573) |
| Target pengguna | Admin Pelabuhan dan Super Admin |

## Tujuan

Aplikasi ini membantu admin pelabuhan untuk:

1. Memantau armada kapal, mercusuar apung, dan sinyal darurat SOS.
2. Mengelola akun Nahkoda dan Kru pelayaran (data KTP, dokumen, penugasan kapal, kata sandi awal).
3. Meninjau izin berlayar, laporan tangkapan, dan verifikasi pengisian BBM.
4. Mengelola jadwal pelayaran, mengirim penugasan, dan memantau kesiapan kapal.
5. Melihat ringkasan aktivitas sistem serta pengguna aktif.

## Peran Pengguna

| Peran | Sumber | Akses saat ini |
| --- | --- | --- |
| `Super Admin` | Tabel `admins` | Login ke panel, akses semua halaman |
| `Admin Pelabuhan` | Tabel `admins` | Login ke panel, akses semua halaman |
| `Nahkoda` / `Kru` | Tabel `crew_accounts` | Belum memiliki alur login sendiri; datanya dikelola admin |

> Catatan: pembedaan hak akses antara `Super Admin` dan `Admin Pelabuhan` belum diterapkan di level rute maupun API. Keduanya saat ini melihat menu dan halaman yang sama.

## Peta Fitur

| Area | Rute Utama | Status Data |
| --- | --- | --- |
| Login Admin | `/`, `/login` | MySQL (`admins`, `admin_sessions`, `activity_logs`) |
| Dashboard | `/dashboard` | MySQL via `/api/dashboard` + fallback lokal |
| Manajemen Akun | `/manajemen-akun`, `/tambah`, `/[id]`, `/[id]/edit`, `/[id]/berhasil` | MySQL penuh via `/api/accounts` |
| Radar Kapal | `/radar-kapal` | Data lokal + sinkronisasi mercusuar dari `/api/dashboard` |
| Live Maps | `/live-maps` | Data statis `live-maps-data.ts` |
| SOS dan Insiden | `/sos-insiden`, `/[id]`, `/[id]/kirim-bantuan` | Data statis `sos-data.ts` |
| Manajemen Pelayaran | `/manage-pelayaran`, `/buat`, `/[id]`, `/[id]/kirim` | Data statis `schedule-data.ts` |
| Izin Berlayar | `/izin-berlayar`, `/[id]`, `/[id]/disetujui` | Data statis `permit-data.ts` |
| Laporan Tangkapan | `/laporan-tangkapan`, `/[id]`, `/[id]/perhitungan` | Data statis `catch-report-data.ts` |
| Data Kapal | `/data-kapal`, `/tambah`, `/[id]`, `/[id]/edit` | Data statis `vessel-data.ts` |

## Status Implementasi (Penting untuk Handover)

### Sudah persisten di MySQL

- Login, logout, sesi admin (`admins`, `admin_sessions`).
- Manajemen Akun: daftar, tambah akun, detail profil lengkap, edit akun, ganti dokumen, reset kata sandi, aktif/nonaktif, catat pengiriman email, hapus akun (API).
- Dashboard: data mercusuar apung, kapal radar, antrean izin berlayar, laporan tangkapan, isi BBM, log aktivitas, statistik akun pengguna; verifikasi status izin/tangkapan/BBM lewat `PATCH /api/dashboard`.
- Radar Kapal: memperbarui status lokasi/aktif/sinyal mercusuar dari database (bila API berhasil).
- Log aktivitas global (`activity_logs`) dicatat pada setiap aksi tulis utama.

### Masih prototipe / data statis

- Live Maps, SOS dan Insiden, Manajemen Pelayaran, Izin Berlayar, Laporan Tangkapan, Data Kapal: seluruh state berada di memori React dan di-reset saat halaman dimuat ulang.
- Pengiriman email pada menu akun hanya mencatat `email_sent_at` dan log; tidak ada integrasi SMTP/email provider.
- OCR KTP, unggah foto/dokumen, dan file fisik hanya berupa simulasi UI (nama berkas disimpan di kolom teks, tidak ada penyimpanan file).
- Ekspor CSV dijalankan di browser dengan `Blob` dan unduhan langsung.
- Izin Berlayar, Laporan Tangkapan, dan Data Kapal belum membaca data dari tabel MySQL `sailing_permits`, `catch_reports`, `vessels` (hanya Dashboard dan sebagian Radar yang memakainya).

## Alur Bisnis Utama yang Tergambar di UI

1. **Login admin** -> Dashboard.
2. **Kelola akun kru/nahkoda**: daftar -> tambah (kode akun otomatis `555-XXX` untuk Nahkoda, `333-XXX` untuk Kru) -> halaman berhasil -> kirim email (simulasi) -> detail/edit.
3. **Monitoring**: Dashboard -> Radar Kapal / Live Maps -> detail SOS -> kirim bantuan.
4. **Pelayaran**: Manajemen Pelayaran -> buat jadwal (4 langkah) -> kirim penugasan -> detail jadwal.
5. **Perizinan**: Izin Berlayar -> tinjau pengajuan -> setujui -> halaman izin disetujui.
6. **Tangkapan**: Laporan Tangkapan -> detail/verifikasi -> perhitungan pajak dan retribusi.
7. **Data master**: Data Kapal -> tambah/edit/detail (6 tab) -> tautan ke pelayaran, akun, dan monitoring.

## Batasan yang Diketahui

- Tidak ada `middleware.ts` atau penjagaan sesi di server untuk halaman/API; lihat [06-autentikasi-dan-keamanan.md](./06-autentikasi-dan-keamanan.md).
- Tidak ada framework migrasi database; perubahan skema dilakukan lewat `database/oceanic_sails_admin.sql` dan `scripts/init-db.mjs`.
- Tidak ada test otomatis (unit/integration/e2e).
- `express` dan `@types/express` tercantum di `package.json` tetapi tidak dipakai di kode.
