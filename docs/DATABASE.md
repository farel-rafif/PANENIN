# Struktur Database PANENIN

Skema ada di `backend/database/schema.sql` (dijalankan oleh `npm run db:migrate`, aman diulang).

## Tabel
15 tabel rancangan awal + 3 tambahan: **transaksi**, **berkas**, **log_aktivitas**.

| Tabel | Fungsi |
|---|---|
| pengguna | Akun, role (buyer/farmer/admin), profil, data bisnis pembeli |
| petani | Profil petani dan status verifikasi (1 pengguna : 1 petani) |
| kategori | Kategori pertanian |
| produk | Produk, harga, satuan, surplus (is_surplus + harga_surplus), status |
| stok_produk | Stok per produk (dipisah sesuai rancangan) |
| keranjang, detail_keranjang | Keranjang pembeli |
| **transaksi** | Transaksi induk satu kali checkout |
| pembayaran | Satu pembayaran per transaksi, bukti transfer, status verifikasi |
| pesanan | Pesanan per petani, anak dari transaksi |
| detail_pesanan | Rincian item (menyimpan nama dan harga saat dibeli) |
| pengiriman | Metode (antar_petani/ambil_langsung) dan status per pesanan |
| ulasan | Rating dan komentar (hanya dari pesanan selesai) |
| donasi, permintaan_donasi | Panen Peduli |
| pengaduan | Laporan pengguna |
| **berkas** | Foto produk dan bukti transfer (disimpan di database karena disk Vercel tidak dapat ditulis) |
| **log_aktivitas** | Jejak aktivitas penting admin |

## Keputusan desain: checkout beberapa petani
Sesuai catatan dokumen konsep, satu checkout menghasilkan **1 transaksi** (induk), **1 pembayaran** (pembeli hanya transfer sekali), dan **N pesanan** (satu per petani) masing-masing dengan pengiriman sendiri.
- Stok dikurangi saat checkout (di dalam transaksi database dengan penguncian baris, sehingga tidak bisa terjual melebihi stok).
- Jika dibatalkan, ditolak lalu kedaluwarsa (24 jam), stok dikembalikan otomatis.
- Setelah admin menyetujui pembayaran, semua pesanan dalam transaksi menjadi "diproses" dan masing-masing petani mengelola pesanannya sendiri.
