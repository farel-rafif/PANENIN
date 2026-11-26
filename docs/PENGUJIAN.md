# Pengujian PANENIN

## Status
- Pemeriksaan sintaks seluruh file backend (`node --check`): lulus.
- Pengujian menjalankan aplikasi (database, API, tampilan) **belum dilakukan oleh pembuat kode** karena lingkungan pembuatan tidak punya akses internet/database. Jalankan checklist di bawah dan catat hasilnya di kolom Hasil.

## Checklist alur utama
| No | Skenario | Hasil |
|---|---|---|
| 1 | `npm run db:setup` sukses, `/api/health` ok | |
| 2 | Registrasi petani dan pembeli; login; email ganda ditolak | |
| 3 | Pembeli tidak bisa membuka /toko atau /admin (dialihkan) | |
| 4 | Petani belum verifikasi tidak bisa menambah produk | |
| 5 | Petani ajukan verifikasi, admin verifikasi | |
| 6 | Petani tambah produk dengan foto (dari ponsel), stok, harga | |
| 7 | Produk surplus tampil di /surplus dengan harga coret | |
| 8 | Pembeli: cari, filter, tambah keranjang, melebihi stok ditolak | |
| 9 | Checkout dua petani sekaligus, pilih metode berbeda per petani | |
| 10 | Stok berkurang setelah checkout; berkurang kembali setelah batal | |
| 11 | Upload bukti transfer; status "menunggu verifikasi" | |
| 12 | Admin menolak (dengan alasan), pembeli kirim ulang, admin setujui | |
| 13 | Pesanan muncul di petani; kirim/siap diambil; pembeli konfirmasi diterima | |
| 14 | Pembeli memberi ulasan (hanya setelah selesai) | |
| 15 | Panen Peduli: buat donasi, ajukan permintaan, setujui, selesai | |
| 16 | Pengaduan dikirim dan ditanggapi admin | |
| 17 | Bukti transfer tidak bisa dibuka pengguna lain (buka /api/berkas/ID tanpa login) | |
| 18 | Tampilan nyaman di ponsel (lebar 375 px) | |
| 19 | Kedaluwarsa: ubah `batas_bayar` di database ke masa lalu, buka riwayat, transaksi dibatalkan dan stok kembali | |
