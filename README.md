# PANENIN
*Panen Lebih Mudah, Hasil Lebih Berharga.*

Marketplace pertanian berbasis web yang menghubungkan petani langsung dengan konsumen dan pembeli bisnis, dilengkapi **Panen Surplus** (hasil panen berlebih dengan harga khusus) dan **Panen Peduli** (donasi hasil pertanian).

**Teknologi:** Vue.js 3 + Vite · Node.js + Express.js · PostgreSQL (Neon) · JWT + bcrypt · Vercel

## Fitur (MVP)
- Marketplace: pencarian, filter kategori/harga, detail produk, ulasan
- Registrasi/login dengan 3 role: Buyer, Farmer, Admin (pembeli bisnis = Buyer dengan profil bisnis)
- Dashboard petani: profil, verifikasi, produk, stok, pesanan masuk, riwayat penjualan, surplus, donasi
- Keranjang, checkout multi-petani (satu pembayaran, pesanan dipecah per petani), pengiriman petani atau ambil langsung
- Pembayaran transfer manual, unggah bukti, verifikasi admin, pembatalan otomatis setelah 24 jam
- Dashboard admin: statistik, verifikasi petani, pembayaran, pengiriman, moderasi produk, kategori, pengguna, donasi, pengaduan, laporan aktivitas

## Menjalankan di komputer sendiri
1. Pasang Node.js 18 atau lebih baru.
2. `npm run install:all`
3. Buat database di [neon.tech](https://neon.tech), lalu salin `backend/.env.example` menjadi `backend/.env` dan isi nilainya (lihat komentar di file).
4. `npm run db:setup` (membuat semua tabel, kategori, dan akun admin)
5. Opsional, data contoh: `npm run db:seed:demo`
6. Terminal 1: `npm run dev:backend` (http://localhost:5000/api/health)
7. Terminal 2: `npm run dev:frontend` (http://localhost:5173)

## Dokumentasi
- [docs/PANDUAN_PENGGUNAAN.md](docs/PANDUAN_PENGGUNAAN.md) — alur penggunaan per role
- [docs/API.md](docs/API.md) — daftar endpoint REST API
- [docs/DATABASE.md](docs/DATABASE.md) — struktur database dan keputusan desain
- [docs/DEPLOY_VERCEL.md](docs/DEPLOY_VERCEL.md) — langkah publikasi
- [docs/PENGUJIAN.md](docs/PENGUJIAN.md) — daftar uji dan status pengujian

## Struktur folder
```
panenin/
├── api/index.js        Pintu masuk Vercel
├── backend/            Express: config, controllers, middleware, routes, services, utils, scripts, database/schema.sql
├── frontend/           Vue 3 + Vite: layouts, pages, components, stores, services, router
├── docs/
└── vercel.json
```

## Status
Fase 1–12 selesai dikerjakan di sisi kode dan dokumentasi. Pengujian end-to-end dan deployment dilakukan oleh pemilik project (lihat docs/PENGUJIAN.md dan docs/DEPLOY_VERCEL.md).
