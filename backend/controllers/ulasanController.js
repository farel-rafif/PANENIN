const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, angka, teks } = require('../utils/validasi');

const tambah = h(async (req, res) => {
  wajib(req.body, { pesanan_id: 'Pesanan', produk_id: 'Produk', rating: 'Penilaian' });
  const pesananId = angka(req.body.pesanan_id, 'Pesanan', { min: 1, bulat: true });
  const produkId = angka(req.body.produk_id, 'Produk', { min: 1, bulat: true });
  const rating = angka(req.body.rating, 'Penilaian', { min: 1, max: 5, bulat: true });

  const ok = await pool.query(
    `SELECT 1 FROM pesanan ps JOIN detail_pesanan d ON d.pesanan_id = ps.id
     WHERE ps.id = $1 AND ps.pembeli_id = $2 AND ps.status = 'selesai' AND d.produk_id = $3`,
    [pesananId, req.user.id, produkId]
  );
  if (!ok.rowCount) throw new AppError('Anda hanya dapat menilai produk dari pesanan yang sudah selesai.', 403);

  try {
    await pool.query(
      'INSERT INTO ulasan (produk_id, pengguna_id, pesanan_id, rating, komentar) VALUES ($1,$2,$3,$4,$5)',
      [produkId, req.user.id, pesananId, rating, teks(req.body.komentar)]
    );
  } catch (e) {
    if (e.code === '23505') throw new AppError('Anda sudah memberi ulasan untuk produk ini.', 409);
    throw e;
  }
  res.status(201).json({ pesan: 'Terima kasih atas ulasan Anda.' });
});

const daftarProduk = h(async (req, res) => {
  const r = await pool.query(
    `SELECT ul.id, ul.rating, ul.komentar, ul.dibuat_pada, split_part(u.nama, ' ', 1) AS nama
     FROM ulasan ul JOIN pengguna u ON u.id = ul.pengguna_id WHERE ul.produk_id = $1 ORDER BY ul.id DESC LIMIT 50`,
    [req.params.id]
  );
  res.json({ data: r.rows });
});

module.exports = { tambah, daftarProduk };
