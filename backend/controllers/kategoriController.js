const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, teks } = require('../utils/validasi');
const { catat } = require('../utils/log');

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const daftar = h(async (req, res) => {
  const r = await pool.query(
    `SELECT k.id, k.nama, k.slug, k.ikon,
       (SELECT COUNT(*) FROM produk p JOIN petani pt ON pt.id = p.petani_id
        WHERE p.kategori_id = k.id AND p.status = 'aktif' AND pt.status_verifikasi = 'terverifikasi') AS jumlah_produk
     FROM kategori k ORDER BY k.nama`
  );
  res.json({ data: r.rows });
});

const tambah = h(async (req, res) => {
  wajib(req.body, { nama: 'Nama kategori' });
  const slug = slugify(req.body.nama);
  if (!slug) throw new AppError('Nama kategori tidak valid.');
  const r = await pool.query('INSERT INTO kategori (nama, slug, ikon) VALUES ($1,$2,$3) RETURNING *',
    [req.body.nama.trim(), slug, teks(req.body.ikon)]);
  await catat(req.user.id, 'kategori_tambah', req.body.nama);
  res.status(201).json({ pesan: 'Kategori ditambahkan.', data: r.rows[0] });
});

const ubah = h(async (req, res) => {
  wajib(req.body, { nama: 'Nama kategori' });
  const r = await pool.query('UPDATE kategori SET nama=$2, slug=$3, ikon=$4 WHERE id=$1 RETURNING *',
    [req.params.id, req.body.nama.trim(), slugify(req.body.nama), teks(req.body.ikon)]);
  if (!r.rowCount) throw new AppError('Kategori tidak ditemukan.', 404);
  await catat(req.user.id, 'kategori_ubah', req.body.nama);
  res.json({ pesan: 'Kategori disimpan.', data: r.rows[0] });
});

const hapus = h(async (req, res) => {
  const dipakai = await pool.query('SELECT 1 FROM produk WHERE kategori_id = $1 LIMIT 1', [req.params.id]);
  if (dipakai.rowCount) throw new AppError('Kategori masih dipakai oleh produk, jadi tidak bisa dihapus.', 409);
  const r = await pool.query('DELETE FROM kategori WHERE id = $1 RETURNING nama', [req.params.id]);
  if (!r.rowCount) throw new AppError('Kategori tidak ditemukan.', 404);
  await catat(req.user.id, 'kategori_hapus', r.rows[0].nama);
  res.json({ pesan: 'Kategori dihapus.' });
});

module.exports = { daftar, tambah, ubah, hapus };
