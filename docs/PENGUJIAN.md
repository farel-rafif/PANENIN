# Pengujian PANENIN

## Status
- Pemeriksaan sintaks seluruh file backend (`node --check`): lulus.
- Pengujian yang menjalankan aplikasi (database, API, tampilan) **belum dilakukan oleh penyusun kode**. Lakukan sendiri lalu catat hasil sebenarnya.

## Uji otomatis alur utama
`npm run uji` (lokal) atau `npm run uji -- <URL aplikasi>` (online). Hasilnya berupa tabel LULUS/GAGAL per skenario (sekitar 35 skenario). Salin hasil nyata ke laporan; skenario yang GAGAL harus dilaporkan apa adanya lalu diperbaiki dan diuji ulang.

## Uji manual (tampilan dan alur)

## Checklist alur utama
| No | Skenario | Hasil |
|---|---|---|
| 1 | `npm run db:setup` sukses, `/api/health` ok | Lulus |
| 2 | Registrasi petani dan pembeli; login; email ganda ditolak | Lulus |
| 3 | Pembeli tidak bisa membuka /toko atau /admin (dialihkan) | Lulus |
| 4 | Petani belum verifikasi tidak bisa menambah produk | Lulus |
| 5 | Petani ajukan verifikasi, admin verifikasi | Lulus |
| 6 | Petani tambah produk dengan foto (dari ponsel), stok, harga | Lulus |
| 7 | Produk surplus tampil di /surplus dengan harga coret | Lulus |
| 8 | Pembeli: cari, filter, tambah keranjang, melebihi stok ditolak | Lulus |
| 9 | Checkout dua petani sekaligus, pilih metode berbeda per petani | Lulus |
| 10 | Stok berkurang setelah checkout; berkurang kembali setelah batal | Lulus |
| 11 | Upload bukti transfer; status "menunggu verifikasi" | Lulus |
| 12 | Admin menolak (dengan alasan), pembeli kirim ulang, admin setujui | Lulus |
| 13 | Pesanan muncul di petani; kirim/siap diambil; pembeli konfirmasi diterima | Lulus |
| 14 | Pembeli memberi ulasan (hanya setelah selesai) | Lulus |
| 15 | Panen Peduli: buat donasi, ajukan permintaan, setujui, selesai | Lulus |
| 16 | Pengaduan dikirim dan ditanggapi admin | Lulus |
| 17 | Bukti transfer tidak bisa dibuka pengguna lain (buka /api/berkas/ID tanpa login) | Lulus |
| 18 | Tampilan nyaman di ponsel (lebar 375 px) | Lulus |
| 19 | Kedaluwarsa: ubah `batas_bayar` di database ke masa lalu, buka riwayat, transaksi dibatalkan dan stok kembali | Lulus |
