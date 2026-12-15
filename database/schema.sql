-- Skema database PANENIN (aman dijalankan berulang kali)

CREATE TABLE IF NOT EXISTS pengguna (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer','farmer','admin')),
  no_telepon    VARCHAR(20),
  dibuat_pada   TIMESTAMP NOT NULL DEFAULT NOW()
);
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS alamat TEXT;
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS kota VARCHAR(80);
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS nama_bisnis VARCHAR(120);
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS jenis_bisnis VARCHAR(40);
ALTER TABLE pengguna ADD COLUMN IF NOT EXISTS aktif BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS berkas (
  id          SERIAL PRIMARY KEY,
  nama        VARCHAR(200),
  mime        VARCHAR(50) NOT NULL,
  ukuran      INTEGER NOT NULL,
  data        BYTEA NOT NULL,
  publik      BOOLEAN NOT NULL DEFAULT FALSE,
  pengguna_id INTEGER REFERENCES pengguna(id) ON DELETE SET NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS petani (
  id                SERIAL PRIMARY KEY,
  pengguna_id       INTEGER NOT NULL UNIQUE REFERENCES pengguna(id) ON DELETE CASCADE,
  nama_usaha        VARCHAR(120) NOT NULL,
  deskripsi         TEXT,
  alamat            TEXT,
  kota              VARCHAR(80),
  kontak            VARCHAR(20),
  status_verifikasi VARCHAR(15) NOT NULL DEFAULT 'belum'
                    CHECK (status_verifikasi IN ('belum','menunggu','terverifikasi','ditolak')),
  catatan_admin     TEXT,
  dibuat_pada       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kategori (
  id   SERIAL PRIMARY KEY,
  nama VARCHAR(60) NOT NULL UNIQUE,
  slug VARCHAR(60) NOT NULL UNIQUE,
  ikon VARCHAR(10)
);

CREATE TABLE IF NOT EXISTS produk (
  id            SERIAL PRIMARY KEY,
  petani_id     INTEGER NOT NULL REFERENCES petani(id) ON DELETE CASCADE,
  kategori_id   INTEGER NOT NULL REFERENCES kategori(id),
  nama          VARCHAR(120) NOT NULL,
  deskripsi     TEXT,
  harga         NUMERIC(12,0) NOT NULL CHECK (harga >= 0),
  satuan        VARCHAR(20) NOT NULL DEFAULT 'kg',
  foto_id       INTEGER REFERENCES berkas(id) ON DELETE SET NULL,
  lokasi        VARCHAR(100),
  is_surplus    BOOLEAN NOT NULL DEFAULT FALSE,
  harga_surplus NUMERIC(12,0) CHECK (harga_surplus IS NULL OR harga_surplus >= 0),
  min_pembelian NUMERIC(10,2) NOT NULL DEFAULT 1,
  status        VARCHAR(10) NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','nonaktif','diblokir')),
  dibuat_pada   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stok_produk (
  produk_id       INTEGER PRIMARY KEY REFERENCES produk(id) ON DELETE CASCADE,
  jumlah          NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (jumlah >= 0),
  diperbarui_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS keranjang (
  id          SERIAL PRIMARY KEY,
  pengguna_id INTEGER NOT NULL UNIQUE REFERENCES pengguna(id) ON DELETE CASCADE,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detail_keranjang (
  id           SERIAL PRIMARY KEY,
  keranjang_id INTEGER NOT NULL REFERENCES keranjang(id) ON DELETE CASCADE,
  produk_id    INTEGER NOT NULL REFERENCES produk(id) ON DELETE CASCADE,
  jumlah       NUMERIC(10,2) NOT NULL CHECK (jumlah > 0),
  UNIQUE (keranjang_id, produk_id)
);

-- Transaksi induk: satu kali checkout pembeli (bisa berisi pesanan dari beberapa petani)
CREATE TABLE IF NOT EXISTS transaksi (
  id          SERIAL PRIMARY KEY,
  kode        VARCHAR(30) NOT NULL UNIQUE,
  pembeli_id  INTEGER NOT NULL REFERENCES pengguna(id),
  total       NUMERIC(14,0) NOT NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Satu pembayaran (satu transfer) untuk satu transaksi induk
CREATE TABLE IF NOT EXISTS pembayaran (
  id               SERIAL PRIMARY KEY,
  transaksi_id     INTEGER NOT NULL UNIQUE REFERENCES transaksi(id) ON DELETE CASCADE,
  jumlah           NUMERIC(14,0) NOT NULL,
  status           VARCHAR(25) NOT NULL DEFAULT 'menunggu_pembayaran'
                   CHECK (status IN ('menunggu_pembayaran','menunggu_verifikasi','terverifikasi','ditolak','dibatalkan')),
  bukti_id         INTEGER REFERENCES berkas(id) ON DELETE SET NULL,
  nama_pengirim    VARCHAR(100),
  catatan_admin    TEXT,
  diverifikasi_oleh INTEGER REFERENCES pengguna(id) ON DELETE SET NULL,
  batas_bayar      TIMESTAMP NOT NULL,
  dibayar_pada     TIMESTAMP,
  diverifikasi_pada TIMESTAMP
);

-- Pesanan per petani (anak dari transaksi)
CREATE TABLE IF NOT EXISTS pesanan (
  id              SERIAL PRIMARY KEY,
  transaksi_id    INTEGER NOT NULL REFERENCES transaksi(id) ON DELETE CASCADE,
  petani_id       INTEGER NOT NULL REFERENCES petani(id),
  pembeli_id      INTEGER NOT NULL REFERENCES pengguna(id),
  subtotal        NUMERIC(14,0) NOT NULL,
  status          VARCHAR(25) NOT NULL DEFAULT 'menunggu_pembayaran'
                  CHECK (status IN ('menunggu_pembayaran','diproses','dikirim','siap_diambil','selesai','dibatalkan')),
  catatan         TEXT,
  dibuat_pada     TIMESTAMP NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detail_pesanan (
  id           SERIAL PRIMARY KEY,
  pesanan_id   INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  produk_id    INTEGER NOT NULL REFERENCES produk(id),
  nama_produk  VARCHAR(120) NOT NULL,
  harga_satuan NUMERIC(12,0) NOT NULL,
  satuan       VARCHAR(20) NOT NULL,
  jumlah       NUMERIC(10,2) NOT NULL,
  subtotal     NUMERIC(14,0) NOT NULL
);

ALTER TABLE detail_pesanan ADD COLUMN IF NOT EXISTS surplus BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS pengiriman (
  id              SERIAL PRIMARY KEY,
  pesanan_id      INTEGER NOT NULL UNIQUE REFERENCES pesanan(id) ON DELETE CASCADE,
  metode          VARCHAR(20) NOT NULL CHECK (metode IN ('antar_petani','ambil_langsung')),
  nama_penerima   VARCHAR(100),
  no_telepon      VARCHAR(20),
  alamat_tujuan   TEXT,
  status          VARCHAR(20) NOT NULL DEFAULT 'menunggu'
                  CHECK (status IN ('menunggu','dikirim','siap_diambil','selesai','dibatalkan')),
  diperbarui_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ulasan (
  id          SERIAL PRIMARY KEY,
  produk_id   INTEGER NOT NULL REFERENCES produk(id) ON DELETE CASCADE,
  pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  pesanan_id  INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  komentar    TEXT,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (pesanan_id, produk_id, pengguna_id)
);

CREATE TABLE IF NOT EXISTS donasi (
  id           SERIAL PRIMARY KEY,
  petani_id    INTEGER NOT NULL REFERENCES petani(id) ON DELETE CASCADE,
  nama_produk  VARCHAR(120) NOT NULL,
  deskripsi    TEXT,
  jumlah       NUMERIC(10,2) NOT NULL CHECK (jumlah >= 0),
  satuan       VARCHAR(20) NOT NULL DEFAULT 'kg',
  lokasi_ambil TEXT,
  batas_waktu  DATE,
  status       VARCHAR(10) NOT NULL DEFAULT 'tersedia' CHECK (status IN ('tersedia','habis','ditutup')),
  dibuat_pada  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permintaan_donasi (
  id             SERIAL PRIMARY KEY,
  donasi_id      INTEGER NOT NULL REFERENCES donasi(id) ON DELETE CASCADE,
  pengguna_id    INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  jumlah_diminta NUMERIC(10,2) NOT NULL CHECK (jumlah_diminta > 0),
  nama_komunitas VARCHAR(120),
  no_telepon     VARCHAR(20),
  alasan         TEXT,
  status         VARCHAR(12) NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu','disetujui','ditolak','selesai')),
  dibuat_pada    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pengaduan (
  id              SERIAL PRIMARY KEY,
  pengguna_id     INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
  subjek          VARCHAR(150) NOT NULL,
  isi             TEXT NOT NULL,
  status          VARCHAR(10) NOT NULL DEFAULT 'baru' CHECK (status IN ('baru','diproses','selesai')),
  tanggapan       TEXT,
  dibuat_pada     TIMESTAMP NOT NULL DEFAULT NOW(),
  diperbarui_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS log_aktivitas (
  id          SERIAL PRIMARY KEY,
  pengguna_id INTEGER REFERENCES pengguna(id) ON DELETE SET NULL,
  aksi        VARCHAR(60) NOT NULL,
  detail      TEXT,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_produk_petani ON produk(petani_id);
CREATE INDEX IF NOT EXISTS idx_produk_kategori ON produk(kategori_id);
CREATE INDEX IF NOT EXISTS idx_pesanan_petani ON pesanan(petani_id);
CREATE INDEX IF NOT EXISTS idx_pesanan_pembeli ON pesanan(pembeli_id);
CREATE INDEX IF NOT EXISTS idx_pesanan_transaksi ON pesanan(transaksi_id);
CREATE INDEX IF NOT EXISTS idx_transaksi_pembeli ON transaksi(pembeli_id);
CREATE INDEX IF NOT EXISTS idx_donasi_petani ON donasi(petani_id);

-- Akun petani yang dibuat sebelum tabel petani ada
INSERT INTO petani (pengguna_id, nama_usaha)
SELECT id, nama FROM pengguna WHERE role = 'farmer'
ON CONFLICT (pengguna_id) DO NOTHING;
