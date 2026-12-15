# Alur Proses dan Hak Akses

## Alur bisnis utama: dari produk hingga pesanan selesai
```mermaid
flowchart TD
  A[Petani daftar] --> B[Petani lengkapi profil dan ajukan verifikasi]
  B --> C{Admin memeriksa}
  C -- ditolak + alasan --> B
  C -- terverifikasi --> D[Petani menambah produk dan stok]
  D --> E[Pembeli mencari produk dan mengisi keranjang]
  E --> F[Checkout: transaksi, pembayaran, dan pesanan per petani dibuat; stok dikurangi]
  F --> G{Pembayaran}
  G -- tidak dibayar 24 jam atau dibatalkan --> X[Dibatalkan; stok dikembalikan]
  G -- bukti transfer diunggah --> H{Admin memeriksa bukti}
  H -- ditolak + alasan --> G
  H -- disetujui --> I[Semua pesanan berstatus Diproses]
  I --> J{Metode per pesanan}
  J -- antar petani --> K[Dikirim]
  J -- ambil langsung --> L[Siap diambil]
  K --> M[Pembeli konfirmasi diterima]
  L --> M
  M --> N[Selesai]
  N --> O[Pembeli memberi ulasan]
```

## Alur Panen Peduli
```mermaid
flowchart LR
  A[Petani terverifikasi menawarkan donasi] --> B[Penerima mengajukan permintaan]
  B --> C{Petani}
  C -- tolak --> D[Ditolak]
  C -- setujui --> E[Jumlah donasi dikurangi]
  E --> F[Penerima mengambil]
  F --> G[Petani menandai selesai]
  G --> H[Tercatat pada indikator dampak]
```

## Matriks hak akses
| Fitur | Publik | Pembeli | Petani | Admin |
|---|:--:|:--:|:--:|:--:|
| Lihat produk, petani, donasi, dampak | ✔ | ✔ | ✔ | ✔ |
| Keranjang, checkout, bukti transfer, ulasan | | ✔ | | |
| Ajukan permintaan donasi | | ✔ | | |
| Kelola profil dan produk sendiri | | | ✔ (terverifikasi untuk menambah) | |
| Proses pesanan masuk, buat donasi | | | ✔ | |
| Konfirmasi pesanan diterima | | ✔ | | |
| Kirim pengaduan | | ✔ | ✔ | |
| Verifikasi petani dan pembayaran | | | | ✔ |
| Kelola kategori, blokir produk, nonaktifkan akun | | | | ✔ |
| Laporan, pengawasan pengiriman dan donasi, tanggapi pengaduan | | | | ✔ |
| Lihat bukti transfer | | pemilik | | ✔ |

Seluruh pembatasan diberlakukan di backend oleh middleware `autentikasi` dan `otorisasi(...role)`, bukan hanya disembunyikan di tampilan.
