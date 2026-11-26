const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, pilihan, teks } = require('../utils/validasi');
const { catat } = require('../utils/log');

const buat = h(async (req, res) => {
  wajib(req.body, { subjek: 'Judul pengaduan', isi: 'Isi pengaduan' });
  await pool.query('INSERT INTO pengaduan (pengguna_id, subjek, isi) VALUES ($1,$2,$3)',
    [req.user.id, req.body.subjek.trim().slice(0, 150), req.body.isi.trim()]);
  res.status(201).json({ pesan: 'Pengaduan terkirim. Admin akan menanggapinya.' });
});

const saya = h(async (req, res) => {
  const r = await pool.query('SELECT id, subjek, isi, status, tanggapan, dibuat_pada FROM pengaduan WHERE pengguna_id=$1 ORDER BY id DESC', [req.user.id]);
  res.json({ data: r.rows });
});

const adminDaftar = h(async (req, res) => {
  const nilai = [];
  let where = '';
  if (req.query.status) { nilai.push(req.query.status); where = 'WHERE pg.status = $1'; }
  const r = await pool.query(
    `SELECT pg.*, u.nama AS pengguna, u.email, u.role FROM pengaduan pg JOIN pengguna u ON u.id = pg.pengguna_id
     ${where} ORDER BY CASE pg.status WHEN 'baru' THEN 0 WHEN 'diproses' THEN 1 ELSE 2 END, pg.id DESC LIMIT 200`,
    nilai
  );
  res.json({ data: r.rows });
});

const adminTanggapi = h(async (req, res) => {
  const status = pilihan(req.body.status, ['diproses', 'selesai'], 'Status');
  const r = await pool.query(
    'UPDATE pengaduan SET status=$2, tanggapan=COALESCE($3, tanggapan), diperbarui_pada=NOW() WHERE id=$1 RETURNING subjek',
    [req.params.id, status, teks(req.body.tanggapan)]
  );
  if (!r.rowCount) throw new AppError('Pengaduan tidak ditemukan.', 404);
  await catat(req.user.id, `pengaduan_${status}`, r.rows[0].subjek);
  res.json({ pesan: 'Pengaduan diperbarui.' });
});

module.exports = { buat, saya, adminDaftar, adminTanggapi };
