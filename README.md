# UI/UX Wrapped 2026 — Beyond the Walls

Mockup rapor tahunan AOT yang kini memakai Vue 3 dan Vite. Preview lokal memuat data contoh; rapor produksi direncanakan tampil setelah anggota masuk melalui API server.

## Menjalankan mockup

```sh
npm install
npm run dev
```

Buka alamat Vite dengan parameter `?demo=1` untuk melihat mockup interaktif. Mode demo hanya tersedia saat development; parameter tersebut tidak membuka mockup atau data contoh pada build produksi.

## Fondasi akses privat

API Vercel memakai Node.js, PostgreSQL, hash password scrypt, dan cookie sesi `HttpOnly`, `Secure`, serta `SameSite=Strict`. Anggota masuk dengan ID dan password, tanpa email. Browser tidak menerima password atau token sesi. Endpoint rapor mengambil pemilik dari sesi dan selalu mencari rapor milik akun itu; ID dari query tidak dipakai untuk menentukan pemilik.

Siapkan PostgreSQL terkelola untuk deployment Vercel, lalu masukkan `DATABASE_URL` sebagai environment variable rahasia di Vercel. Untuk pengembangan lokal, salin `.env.example` menjadi `.env.local` dan isi connection string pribadi. Jangan commit file environment atau masukkan kredensial ke URL publik.

Inisialisasi tabel pada database yang sudah dipilih:

```sh
npm run db:init
```

Buat tiap akun secara manual di terminal interaktif. ID, nama, role, dan password dimasukkan saat diminta; password tidak ditampilkan atau disimpan di source code:

```sh
npm run db:create-account
```

Role yang didukung: `designer`, `researcher`, `illustrator`, `engineer`, dan `member` sebagai role awal sebelum penugasan diketahui. Gunakan password unik minimal 15 karakter. Skrip `npm run db:bootstrap-team` membuat akun anggota awal dan mencetak password unik satu kali; simpan serta bagikan kredensial itu dengan aman. Skrip tidak menyimpan email. Belum ada data rapor yang diisi otomatis. Setelah service dan database dikonfigurasi, jalankan `vercel dev` untuk menguji API lokal, atau gunakan deployment Preview Vercel. Akun masuk saat ini akan mendapat pesan bahwa rapornya belum tersedia sampai data rapor diintegrasikan.

## Pemeriksaan lokal

```sh
npm test
npm run build
```

Tes API menggunakan PostgreSQL tiruan di proses lokal; itu memeriksa isolasi sesi dan tidak menggantikan pengujian dengan database dan konfigurasi Vercel sebenarnya.
