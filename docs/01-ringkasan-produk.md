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
| Data Kapal | `/data-kapal`, `/tambah`, `/[id]`, `/[id]/edit` | Data statis + store sesi klien `vessel-data.ts` (termasuk foto unggahan) |
| Mercusuar Apung | `/mercusuar-apung`, `/tambah`, `/[id]`, `/[id]/edit` | Data statis + store sesi klien `buoy-data.ts` |

## Status Implementasi (Penting untuk Handover)

### Sudah persisten di MySQL

- Login, logout, sesi admin (`admins`, `admin_sessions`).
- Manajemen Akun: daftar, tambah akun, detail profil lengkap, edit akun, ganti dokumen, reset kata sandi, aktif/nonaktif, catat pengiriman email, hapus akun (API).
- Dashboard: data mercusuar apung, kapal radar, antrean izin berlayar, laporan tangkapan, isi BBM, log aktivitas, statistik akun pengguna; verifikasi status izin/tangkapan/BBM lewat `PATCH /api/dashboard`.
- Radar Kapal: memperbarui status lokasi/aktif/sinyal mercusuar dari database (bila API berhasil).
- Log aktivitas global (`activity_logs`) dicatat pada setiap aksi tulis utama.

### Masih prototipe / data statis

- Live Maps, SOS dan Insiden, Manajemen Pelayaran, Izin Berlayar, Laporan Tangkapan, Data Kapal, dan Mercusuar Apung: seluruh state berada di memori klien (`useSyncExternalStore`/React state) dan di-reset saat halaman dimuat ulang.
- Pengiriman email pada menu akun hanya mencatat `email_sent_at` dan log; tidak ada integrasi SMTP/email provider.
- OCR KTP, unggah dokumen PDF/izin, dan cetak surat masih berupa simulasi UI; unggah foto diri akun (`URL.createObjectURL`) dan unggah foto kapal (`FileReader` data URL) hanya tampil pada sesi browser klien dan belum disimpan ke penyimpanan berkas server/MySQL.
- Ekspor CSV dijalankan di browser dengan `Blob` dan unduhan langsung.
- Izin Berlayar, Laporan Tangkapan, Data Kapal, dan Mercusuar Apung belum membaca data dari tabel MySQL `sailing_permits`, `catch_reports`, `vessels`, `buoys` (hanya Dashboard dan sebagian Radar yang memakainya).

## Alur Bisnis Utama yang Tergambar di UI

1. **Login admin** -> Dashboard.
2. **Kelola akun kru/nahkoda**: daftar -> tambah (kode akun otomatis `555-XXX` untuk Nahkoda, `333-XXX` untuk Kru) -> halaman berhasil -> kirim email (simulasi) -> detail/edit.
3. **Monitoring**: Dashboard -> Radar Kapal / Live Maps -> detail SOS -> kirim bantuan.
4. **Pelayaran**: Manajemen Pelayaran -> buat jadwal (4 langkah) -> kirim penugasan -> detail jadwal.
5. **Perizinan**: Izin Berlayar -> tinjau pengajuan -> setujui -> halaman izin disetujui.
6. **Tangkapan**: Laporan Tangkapan -> detail/verifikasi -> perhitungan pajak dan retribusi.
7. **Data master**:
   - Data Kapal -> tambah/edit (termasuk unggah foto kapal)/detail (6 tab) -> tautan ke pelayaran, akun, dan monitoring.
   - Mercusuar Apung -> peta & grid unit -> tambah/edit (pemilih titik peta)/detail (5 tab + jadwal inspeksi) -> tautan ke kapal, SOS, dan radar.

## Batasan yang Diketahui

- Guard sesi halaman dan API sudah aktif lewat `src/proxy.ts` dan `src/lib/api-auth.ts`, namun pembedaan otorisasi antara peran `Super Admin` dan `Admin Pelabuhan` (RBAC) belum diterapkan; lihat [06-autentikasi-dan-keamanan.md](./06-autentikasi-dan-keamanan.md).
- Tidak ada framework migrasi database; perubahan skema dilakukan lewat `database/oceanic_sails_admin.sql` dan `scripts/init-db.mjs`.
- Tidak ada test otomatis (unit/integration/e2e).
- `express` dan `@types/express` tercantum di `package.json` tetapi tidak dipakai di kode.
