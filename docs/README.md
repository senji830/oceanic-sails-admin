# Dokumentasi Oceanic Sails - Admin Web Dashboard

Kumpulan dokumentasi teknis modular untuk proyek **Oceanic Sails Admin Web Dashboard**. Dokumen ini disusun agar mudah dibaca manusia maupun diserahkan ke AI lain (handover), dengan setiap topik dipisah ke berkas sendiri.

## Peta Dokumen

| No | Dokumen | Isi |
| --- | --- | --- |
| 01 | [Ringkasan Produk](./01-ringkasan-produk.md) | Tujuan aplikasi, pengguna, fitur utama, status implementasi nyata vs prototipe |
| 02 | [Tech Stack](./02-tech-stack.md) | Dependensi, versi, konfigurasi Next.js, Tailwind, TypeScript, skrip npm |
| 03 | [Arsitektur Aplikasi](./03-arsitektur-aplikasi.md) | Lapisan aplikasi, alur request, model rendering, sumber data per fitur |
| 04 | [Struktur Proyek](./04-struktur-proyek.md) | Pohon direktori dan tanggung jawab setiap berkas/komponen |
| 05 | [Skema Database](./05-skema-database.md) | ERD, detail 12 tabel MySQL, indeks, relasi, seed, dan skrip inisialisasi |
| 06 | [Autentikasi dan Keamanan](./06-autentikasi-dan-keamanan.md) | Alur login, hash scrypt, sesi database, cookie, catatan keamanan |
| 07 | [Referensi API](./07-referensi-api.md) | Seluruh Route Handler, request, response, dan kode error |
| 08 | [Halaman dan Alur Fitur](./08-halaman-dan-alur-fitur.md) | Daftar rute, fitur, sumber data, dan peta navigasi antar halaman |
| 09 | [Komponen dan Modul Data](./09-komponen-dan-data.md) | Komponen bersama, form, kanvas SVG, dan modul data statis |
| 10 | [Desain UI dan Motion](./10-desain-ui-dan-motion.md) | Token warna, layout shell, sistem animasi, aset merek |
| 11 | [Konvensi Pengembangan](./11-konvensi-pengembangan.md) | Aturan Next.js 16, React 19, Tailwind v4, dan batasan desain |
| 12 | [Panduan Setup dan Operasional](./12-panduan-setup-dan-operasional.md) | Instalasi, environment, database, lint/build, troubleshooting, Git |
| 13 | [Panduan Handover untuk AI](./13-panduan-handover-ai.md) | Cara cepat memahami proyek, sumber kebenaran, utang teknis, checklist perubahan |
| 14 | [Progress dan Log Perubahan](./14-progress-dan-log-perubahan.md) | Status dokumentasi, matriks progres fitur, log perubahan hidup, peta update dokumen |

## Aturan Update Dokumentasi

Dokumentasi ini wajib dijaga tetap sinkron dengan kode:

1. Setiap perubahan yang memengaruhi arsitektur, rute, API, skema database, dependensi, env, keamanan, atau status implementasi fitur wajib memperbarui dokumen terkait di `docs/`.
2. Setiap perubahan wajib menambah entri di [14-progress-dan-log-perubahan.md](./14-progress-dan-log-perubahan.md) (bagian Log Perubahan) dan memperbarui matriks progres bila status fitur berubah.
3. Jika menemukan dokumen yang sudah usang, perbaiki pada kesempatan yang sama dan catat sebagai `sinkronisasi dokumentasi` di log perubahan.
4. Peta "jenis perubahan -> dokumen yang wajib diperbarui" tersedia di dokumen 14.
5. `AGENTS.md` di root proyek selalu merujuk ke folder `docs/` ini; jangan hapus rujukan tersebut.

## Ringkasan Singkat

- **Produk**: Dashboard admin pelabuhan perikanan Oceanic Sails (Bahasa Indonesia).
- **Stack inti**: Next.js `16.4.6` (App Router, Turbopack, `cacheComponents: true`), React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.3`, MySQL `8.4.3` (Laragon), `mysql2`.
- **Autentikasi**: ID Admin + kata sandi (hash `scrypt` bergaram), sesi tersimpan di tabel `admin_sessions`, cookie `httpOnly` `os_session`.
- **Database**: 12 tabel di `oceanic_sails_admin`; skema kanonik di `database/oceanic_sails_admin.sql`, dump snapshot di `database/oceanic_sails_admin_laragon_dump.sql`.
- **Fitur yang sudah terhubung MySQL**: Login/logout/sesi, Dashboard (mercusuar, izin, tangkapan, BBM, log, statistik akun), Radar Kapal (sinkronisasi mercusuar), Manajemen Akun lengkap (daftar, tambah, detail, edit, reset sandi, toggle status, catat kirim email, hapus via API).
- **Fitur yang masih berbasis data statis di klien**: Live Maps, SOS dan Insiden, Manajemen Pelayaran, Izin Berlayar, Laporan Tangkapan, Data Kapal. Perubahan pada halaman ini tidak persisten setelah refresh.

## Titik Masuk Cepat

1. Baca [01-ringkasan-produk.md](./01-ringkasan-produk.md) dan [03-arsitektur-aplikasi.md](./03-arsitektur-aplikasi.md).
2. Untuk pekerjaan database, baca [05-skema-database.md](./05-skema-database.md).
3. Untuk menambah atau mengubah fitur, baca [08-halaman-dan-alur-fitur.md](./08-halaman-dan-alur-fitur.md) dan [11-konvensi-pengembangan.md](./11-konvensi-pengembangan.md).
4. Untuk handover ke AI lain, mulai dari [13-panduan-handover-ai.md](./13-panduan-handover-ai.md).

Dokumen lama di root proyek tetap dipertahankan: `README.md` (panduan instalasi tim) dan `dokumentasi.md` (ringkasan proyek). Folder `docs/` ini adalah sumber dokumentasi teknis yang lebih rinci dan modular.
