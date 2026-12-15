# Dokumentasi API PANENIN

Base URL: `/api`. Format JSON. Autentikasi: header `Authorization: Bearer <token>`.
Kesalahan selalu berbentuk `{ "pesan": "..." }` dengan status HTTP yang sesuai (400, 401, 403, 404, 409, 500).

| Metode | Endpoint | Akses | Fungsi |
|---|---|---|---|
| GET | /health(?db=1) | publik | Cek server (dan koneksi database) |
| GET | /dampak | publik | Indikator dampak sosial dari database |
| POST | /auth/registrasi | publik | Daftar (role buyer/farmer) |
| POST | /auth/login | publik | Masuk, mengembalikan token |
| GET | /auth/saya | login | Data akun |
| PUT | /pengguna/profil | login | Ubah profil |
| PUT | /pengguna/password | login | Ganti kata sandi |
| GET | /kategori | publik | Daftar kategori |
| POST/PUT/DELETE | /kategori(/:id) | admin | Kelola kategori |
| GET | /produk | publik | Daftar produk. Query: cari, kategori, min, max, surplus=1, petani, urut, halaman, per |
| GET | /produk/:id | publik | Detail produk + ulasan |
| GET | /produk/saya/daftar | farmer | Produk milik petani (?surplus=1) |
| POST | /produk | farmer terverifikasi | Tambah produk |
| PUT | /produk/:id | farmer | Ubah produk (termasuk stok) |
| PATCH | /produk/:id/stok | farmer | Ubah stok |
| PATCH | /produk/:id/status | farmer | Tampilkan/sembunyikan |
| GET | /produk/admin/daftar | admin | Semua produk |
| PATCH | /produk/admin/:id/status | admin | Blokir/aktifkan |
| GET | /petani/:id | publik | Profil publik petani |
| GET/PUT | /petani/saya | farmer | Profil petani |
| POST | /petani/saya/verifikasi | farmer | Ajukan verifikasi |
| GET | /petani/admin/daftar | admin | Daftar petani (?status) |
| PATCH | /petani/admin/:id/verifikasi | admin | Verifikasi/tolak |
| GET/POST/DELETE | /keranjang | buyer | Lihat, tambah, kosongkan |
| PUT/DELETE | /keranjang/:produkId | buyer | Ubah jumlah, hapus item |
| POST | /pesanan/checkout | buyer | Buat transaksi (body: nama_penerima, no_telepon, alamat, catatan, metode{petani_id: antar_petani/ambil_langsung}) |
| GET | /pesanan | buyer | Riwayat transaksi |
| GET | /pesanan/transaksi/:id | buyer/admin | Detail transaksi + pesanan per petani |
| POST | /pesanan/transaksi/:id/batal | buyer | Batalkan sebelum bukti diverifikasi |
| GET | /pesanan/masuk | farmer | Pesanan masuk (?status) |
| GET | /pesanan/ringkasan-penjualan | farmer | Ringkasan pendapatan |
| PATCH | /pesanan/:id/status | farmer/buyer | dikirim, siap_diambil, selesai |
| GET | /pembayaran/rekening | login | Rekening tujuan transfer |
| POST | /pembayaran/transaksi/:id/bukti | buyer | Kirim bukti (bukti_id, nama_pengirim) |
| GET | /pembayaran | admin | Daftar pembayaran (?status) |
| PATCH | /pembayaran/:id/verifikasi | admin | aksi: setujui/tolak |
| GET | /pengiriman | admin | Pengawasan pengiriman |
| GET | /donasi | publik | Donasi tersedia |
| POST | /donasi | farmer | Buat donasi |
| GET | /donasi/saya/daftar | farmer | Donasi saya |
| PATCH | /donasi/:id/tutup | farmer/admin | Tutup donasi |
| POST | /donasi/:id/permintaan | buyer | Ajukan permintaan |
| GET | /donasi/permintaan/saya | buyer | Permintaan saya |
| GET | /donasi/permintaan/masuk | farmer | Permintaan masuk |
| PATCH | /donasi/permintaan/:id | farmer | disetujui, ditolak, selesai |
| GET | /donasi/admin/daftar | admin | Semua donasi |
| POST | /ulasan | buyer | Ulasan produk dari pesanan selesai |
| GET | /ulasan/produk/:id | publik | Ulasan produk |
| POST/GET | /pengaduan(/saya) | buyer/farmer | Kirim dan lihat pengaduan |
| GET/PATCH | /pengaduan(/:id) | admin | Kelola pengaduan |
| POST | /berkas?publik=1 | login | Unggah gambar (multipart, field `file`, maks 2 MB) |
| GET | /berkas/:id | publik/privat | Ambil gambar. Bukti transfer hanya pemilik dan admin |
| GET | /admin/statistik, /admin/laporan | admin | Statistik dan laporan |
| GET | /admin/pengguna | admin | Daftar pengguna |
| PATCH | /admin/pengguna/:id/aktif | admin | Aktif/nonaktifkan akun |
