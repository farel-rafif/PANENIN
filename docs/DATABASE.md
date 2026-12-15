# Struktur Database PANENIN

Skema ada di `database/schema.sql` (dijalankan oleh `npm run db:migrate`, aman diulang).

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

## Diagram ERD
```mermaid
erDiagram
  pengguna ||--o| petani : "memiliki profil"
  pengguna ||--o| keranjang : memiliki
  keranjang ||--o{ detail_keranjang : berisi
  petani ||--o{ produk : menjual
  kategori ||--o{ produk : mengelompokkan
  produk ||--|| stok_produk : "memiliki stok"
  produk ||--o{ detail_keranjang : "dimasukkan ke"
  pengguna ||--o{ transaksi : "melakukan checkout"
  transaksi ||--|| pembayaran : "dibayar lewat"
  transaksi ||--o{ pesanan : "dipecah per petani"
  petani ||--o{ pesanan : menerima
  pesanan ||--o{ detail_pesanan : berisi
  produk ||--o{ detail_pesanan : "dibeli sebagai"
  pesanan ||--|| pengiriman : "dikirim/diambil lewat"
  pesanan ||--o{ ulasan : "dinilai lewat"
  produk ||--o{ ulasan : "mendapat"
  petani ||--o{ donasi : menawarkan
  donasi ||--o{ permintaan_donasi : menerima
  pengguna ||--o{ permintaan_donasi : mengajukan
  pengguna ||--o{ pengaduan : mengirim
  pengguna ||--o{ berkas : mengunggah
  pengguna ||--o{ log_aktivitas : "tercatat di"
```

## Batasan data penting
- `role` hanya `buyer`, `farmer`, `admin`; registrasi publik tidak dapat membuat admin.
- Harga, stok, dan jumlah bernilai tidak negatif (CHECK constraint); stok tidak dapat di bawah nol.
- `status` pada pembayaran, pesanan, pengiriman, donasi, dan pengaduan dibatasi nilai tertentu (CHECK constraint).
- Produk tidak dihapus permanen: petani menyembunyikannya (`nonaktif`) dan admin dapat memblokir (soft delete), sehingga riwayat pesanan tetap utuh.
- `detail_pesanan` menyimpan nama, harga, satuan, dan penanda surplus saat pembelian agar riwayat tidak berubah ketika produk diubah.
