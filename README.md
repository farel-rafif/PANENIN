# PANENIN
*Panen Lebih Mudah, Hasil Lebih Berharga.*

Proyek Akhir **Pengembangan Web (DGT1.62.7009)** — Program Studi Bisnis Digital, Fakultas Ekonomi dan Bisnis, Universitas Negeri Padang. Kelompok 6, Kelas Rabu (202613670046).

- **Aplikasi live:** `[https://panenin-neon.vercel.app]`
- **Versi:** `[ISI: tag rilis atau commit SHA final, contoh v1.0.0 / a1b2c3d]`
- Kredensial akun evaluasi **tidak** dicantumkan di sini; lihat lampiran pada laporan akhir.

## 1. Masalah, target pengguna, dan tiga pilar

**Masalah.** Petani kecil sulit menjangkau pembeli secara langsung dan bergantung pada perantara; informasi harga dan stok belum transparan; pembeli bisnis (restoran, toko, katering, UMKM) sulit mendapat pemasok yang konsisten; hasil panen berlebih berpotensi terbuang.

**Target pengguna.**
| Pengguna | Kebutuhan |
|---|---|
| Petani | Menjual hasil panen langsung, mengatur harga dan stok, menjual surplus, menyalurkan donasi |
| Pembeli individu | Menemukan dan membeli hasil pertanian segar |
| Pembeli bisnis | Membeli dalam jumlah lebih besar dari beberapa petani sekaligus (akun pembeli dengan profil bisnis) |
| Admin | Memverifikasi petani dan pembayaran, memoderasi, mengawasi donasi dan pengaduan |

**Tiga pilar.**
| Pilar | Bukti di aplikasi |
|---|---|
| Teknologi | REST API Express, PostgreSQL (Neon), JWT + bcrypt, otorisasi per peran di backend, transaksi basis data untuk stok dan pembayaran |
| Bisnis | Penjualan langsung petani ke pembeli. Sumber pendapatan yang direncanakan (komisi transaksi, promosi produk, paket premium, fitur pembeli bisnis) **belum diterapkan** pada versi ini; besarannya belum ditetapkan |
| Sosial | Panen Surplus (harga khusus untuk hasil panen berlebih) dan Panen Peduli (donasi). Indikator dihitung dari basis data di halaman `/dampak` |

## 2. Fitur utama per peran
**Pembeli:** pencarian dan filter produk, keranjang, pemesanan dari beberapa petani dalam satu kali bayar, unggah bukti transfer, pantau status, konfirmasi penerimaan, ulasan, pengajuan donasi, pengaduan.
**Petani:** registrasi dan pengajuan verifikasi, kelola produk dan stok, harga surplus, pesanan masuk dan status pengiriman/pengambilan, riwayat penjualan, penawaran donasi, pengaduan.
**Admin:** statistik, verifikasi petani, verifikasi pembayaran, pengawasan pengiriman, moderasi produk, kategori, manajemen pengguna, pengawasan donasi, pengaduan, laporan aktivitas.
**Umum:** halaman Profil Tim (`/tim`) dan Dampak Sosial (`/dampak`).

## 3. Teknologi
Vue.js 3 + Vite + Pinia + Vue Router · Node.js + Express.js · PostgreSQL (Neon) · JWT, bcrypt, Multer, Helmet · Vercel.
Foto produk dan bukti transfer disimpan di basis data karena disk Vercel tidak dapat ditulis.

## 4. Struktur folder
```
panenin/
├── frontend/        Aplikasi Vue 3 (pages, layouts, components, stores, services, data/tim.js)
├── backend/         API Express (config, controllers, middleware, routes, services, utils, scripts)
├── database/        schema.sql (skema dan migrasi)
├── docs/            API, basis data (ERD), alur proses, panduan, pengujian
├── api/index.js     Pintu masuk Vercel
├── .env.example     Template variabel lingkungan (tanpa nilai rahasia)
├── vercel.json
└── README.md
```

## 5. Menjalankan secara lokal
Prasyarat: Node.js 18 atau lebih baru dan akun Neon (gratis).

```bash
npm run install:all                 # pasang dependensi root, backend, dan frontend
cp .env.example backend/.env        # lalu isi nilainya (Windows: salin manual)
npm run db:setup                    # membuat tabel, kategori, dan akun admin
npm run db:seed:demo                # opsional: data contoh (SIMULASI)
npm run dev:backend                 # http://localhost:5000/api/health
npm run dev:frontend                # http://localhost:5173
```

Variabel penting di `backend/.env` (lihat `.env.example`): `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_PASSWORD`, `REKENING_BANK`, `REKENING_NOMOR`, `REKENING_ATAS_NAMA`. **Jangan** meng-commit berkas `.env`.

Skema basis data: `database/schema.sql` (dijalankan oleh `npm run db:migrate`, aman diulang). Diagram dan penjelasan ada di [docs/DATABASE.md](docs/DATABASE.md).

## 6. Pengujian
Skrip uji alur utama (registrasi, otorisasi, verifikasi petani, produk, keranjang, checkout dua petani, pembatalan dan stok, pembayaran, status pesanan, ulasan, donasi, pengaduan):

```bash
npm run uji                                      # menguji server lokal
npm run uji -- https://panenin-neon.vercel.app   # menguji server online
```
Skrip membuat data uji berawalan `uji-` pada basis data yang dipakai server. Hasil uji yang dicatat di laporan harus berasal dari eksekusi nyata. Daftar uji manual ada di [docs/PENGUJIAN.md](docs/PENGUJIAN.md).

## 7. Dokumentasi
[Panduan penggunaan](docs/PANDUAN_PENGGUNAAN.md) · [REST API](docs/API.md) · [Basis data dan ERD](docs/DATABASE.md) · [Alur proses dan hak akses](docs/ALUR.md) · [Deployment](docs/DEPLOY_VERCEL.md) · [Pengujian](docs/PENGUJIAN.md)

## 8. Tim
| No | Nama | NIM | Username GitHub | Pembagian tugas |
|---|---|---|---|---|
| 1 | Farel Muhammad Rafif | 24367093 | farel-rafif | Bertanggung jawab atas pengembangan website PANENIN secara full-stack, meliputi perancangan frontend, pengembangan backend, pengelolaan database, dan integrasi fitur. Turut berkontribusi dalam penyempurnaan konsep dan ide proyek serta melakukan pengujian fungsionalitas website. | 
| 2 | Rafa Shabira Syaida | 23367042 | rafashbr | Bertanggung jawab dalam penyusunan proposal dan laporan proyek, termasuk perumusan latar belakang, tujuan, serta dokumentasi kegiatan. Turut berkontribusi dalam pengembangan dan penyempurnaan konsep ide serta melakukan pengujian website untuk memastikan kesesuaian fitur dengan tujuan proyek. |
| 3 | Salsabila Ezvi Azahra | 23367051 | salsabilaezvi | Berkontribusi dalam penyusunan dan penyempurnaan proposal serta laporan proyek, termasuk pengumpulan informasi dan penyusunan materi pendukung. Turut berpartisipasi dalam pengembangan ide, penyempurnaan konsep, serta pengujian website. |
| 4 | M. Sirhan Dilsapid | 24367017 | sirhan0810 | Berkontribusi dalam memberikan masukan terhadap konsep proyek serta membantu pemeriksaan kelengkapan informasi dan materi pendukung. Turut membantu melakukan pengecekan tampilan dan pengujian dasar website untuk memastikan informasi tersaji dengan baik. |
| 5 | Salma Aida Putri | 23367050 | salmaaidaputri | Bertanggung jawab atas penyusunan materi presentasi (PowerPoint), meliputi pengorganisasian informasi, perancangan tampilan slide, dan penyajian hasil proyek. Turut berkontribusi dalam penyempurnaan konsep dan ide serta melakukan pengujian website. |

> Isi kolom username dan pembagian tugas di tabel ini, dan samakan dengan `frontend/src/data/tim.js` (sumber data halaman Profil Tim di aplikasi).

## 9. Transparansi penggunaan AI
- **Alat AI:** Claude (Anthropic), Gemini, Chatgpt.
- **Ruang lingkup bantuan:** Penyempurnaan ide, perancangan arsitektur dan basis data, penulisan kode backend dan frontend, skrip uji,problem solving, perbaikan bug, serta penyusunan dokumentasi.
- **Metode verifikasi oleh tim:** membaca dan menjalankan kode, menjalankan npm run uji, uji manual per peran, perbaikan bug yang ditemukan
- **Kerahasiaan:** kunci API, kata sandi, dan `DATABASE_URL` tidak diunggah ke platform AI.
- **Data simulasi:** akun dan produk dari `db:seed:demo` berlabel "Data simulasi" dan dibuat hanya untuk demonstrasi. Angka pada halaman Dampak Sosial dihitung dari data di basis data, termasuk data simulasi bila ada, dan bukan hasil penggunaan di masyarakat.

## 10. Aset pihak ketiga dan lisensi
| Aset | Lisensi |
|---|---|
| Vue, Vue Router, Pinia, Vite | MIT |
| Express, cors, helmet, multer, pg, bcrypt, jsonwebtoken | MIT |
| dotenv | BSD-2-Clause |
| Font Bricolage Grotesque dan Figtree (Google Fonts) | SIL Open Font License 1.1 |
| Ikon | SVG buatan sendiri; ikon emoji memakai emoji bawaan perangkat |
