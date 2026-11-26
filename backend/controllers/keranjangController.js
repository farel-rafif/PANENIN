const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { angka } = require('../utils/validasi');

const EFEKTIF = `(CASE WHEN p.is_surplus AND p.harga_surplus IS NOT NULL THEN p.harga_surplus ELSE p.harga END)`;

async function idKeranjang(uid) {
  const r = await pool.query(
    `INSERT INTO keranjang (pengguna_id) VALUES ($1)
     ON CONFLICT (pengguna_id) DO UPDATE SET pengguna_id = EXCLUDED.pengguna_id RETURNING id`,
    [uid]
  );
  return r.rows[0].id;
}

async function bacaKeranjang(uid) {
  const r = await pool.query(
    `SELECT dk.produk_id, dk.jumlah, p.nama, p.satuan, p.foto_id, p.min_pembelian, ${EFEKTIF} AS harga,
       s.jumlah AS stok, pt.id AS petani_id, pt.nama_usaha AS petani,
       (p.status = 'aktif' AND pt.status_verifikasi = 'terverifikasi') AS tersedia
     FROM keranjang k
     JOIN detail_keranjang dk ON dk.keranjang_id = k.id
     JOIN produk p ON p.id = dk.produk_id
     JOIN petani pt ON pt.id = p.petani_id
     JOIN stok_produk s ON s.produk_id = p.id
     WHERE k.pengguna_id = $1 ORDER BY pt.id, dk.id`,
    [uid]
  );
  const items = r.rows.map((i) => ({
    ...i,
    foto_url: i.foto_id ? `/api/berkas/${i.foto_id}` : null,
    subtotal: Math.round(i.harga * i.jumlah)
  }));
  return { items, total: items.reduce((a, i) => a + i.subtotal, 0), jumlah_item: items.length };
}

async function cekProduk(produkId, jumlah) {
  const r = await pool.query(
    `SELECT p.nama, p.min_pembelian, p.status, s.jumlah AS stok, pt.status_verifikasi
     FROM produk p JOIN stok_produk s ON s.produk_id = p.id JOIN petani pt ON pt.id = p.petani_id WHERE p.id = $1`,
    [produkId]
  );
  const p = r.rows[0];
  if (!p || p.status !== 'aktif' || p.status_verifikasi !== 'terverifikasi') throw new AppError('Produk ini sudah tidak dijual.', 404);
  if (jumlah > p.stok) throw new AppError(`Stok ${p.nama} tinggal ${p.stok}.`);
  if (jumlah < p.min_pembelian) throw new AppError(`Minimal pembelian ${p.nama} adalah ${p.min_pembelian}.`);
}

const lihat = h(async (req, res) => res.json(await bacaKeranjang(req.user.id)));

const tambah = h(async (req, res) => {
  const produkId = angka(req.body.produk_id, 'Produk', { min: 1, bulat: true });
  const jumlah = angka(req.body.jumlah ?? 1, 'Jumlah', { min: 0.01 });
  const kid = await idKeranjang(req.user.id);
  const ada = await pool.query('SELECT jumlah FROM detail_keranjang WHERE keranjang_id=$1 AND produk_id=$2', [kid, produkId]);
  const baru = (ada.rowCount ? ada.rows[0].jumlah : 0) + jumlah;
  await cekProduk(produkId, baru);
  await pool.query(
    `INSERT INTO detail_keranjang (keranjang_id, produk_id, jumlah) VALUES ($1,$2,$3)
     ON CONFLICT (keranjang_id, produk_id) DO UPDATE SET jumlah = EXCLUDED.jumlah`,
    [kid, produkId, baru]
  );
  res.status(201).json({ pesan: 'Masuk ke keranjang.', ...(await bacaKeranjang(req.user.id)) });
});

const ubah = h(async (req, res) => {
  const jumlah = angka(req.body.jumlah, 'Jumlah', { min: 0.01 });
  await cekProduk(Number(req.params.produkId), jumlah);
  const kid = await idKeranjang(req.user.id);
  await pool.query('UPDATE detail_keranjang SET jumlah=$3 WHERE keranjang_id=$1 AND produk_id=$2', [kid, req.params.produkId, jumlah]);
  res.json(await bacaKeranjang(req.user.id));
});

const hapusItem = h(async (req, res) => {
  const kid = await idKeranjang(req.user.id);
  await pool.query('DELETE FROM detail_keranjang WHERE keranjang_id=$1 AND produk_id=$2', [kid, req.params.produkId]);
  res.json(await bacaKeranjang(req.user.id));
});

const kosongkan = h(async (req, res) => {
  const kid = await idKeranjang(req.user.id);
  await pool.query('DELETE FROM detail_keranjang WHERE keranjang_id=$1', [kid]);
  res.json(await bacaKeranjang(req.user.id));
});

module.exports = { lihat, tambah, ubah, hapusItem, kosongkan };
