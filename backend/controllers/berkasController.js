const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');

const JENIS = { 'image/jpeg': [0xff, 0xd8, 0xff], 'image/png': [0x89, 0x50, 0x4e, 0x47] };

// Pemeriksaan sederhana isi file agar sesuai jenis yang dinyatakan
function isiSesuai(file) {
  if (file.mimetype === 'image/webp') return file.buffer.slice(8, 12).toString() === 'WEBP';
  const tanda = JENIS[file.mimetype];
  return tanda && tanda.every((b, i) => file.buffer[i] === b);
}

const unggah = h(async (req, res) => {
  if (!req.file) throw new AppError('Pilih file gambar terlebih dahulu.');
  if (!isiSesuai(req.file)) throw new AppError('Isi file tidak sesuai dengan jenis gambar.');
  const publik = req.query.publik === '1' && ['farmer', 'admin'].includes(req.user.role);
  const r = await pool.query(
    'INSERT INTO berkas (nama, mime, ukuran, data, publik, pengguna_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
    [req.file.originalname.slice(0, 200), req.file.mimetype, req.file.size, req.file.buffer, publik, req.user.id]
  );
  res.status(201).json({ id: r.rows[0].id, url: `/api/berkas/${r.rows[0].id}` });
});

const tampilkan = h(async (req, res) => {
  const r = await pool.query('SELECT mime, data, publik, pengguna_id FROM berkas WHERE id = $1', [req.params.id]);
  if (!r.rowCount) throw new AppError('File tidak ditemukan.', 404);
  const b = r.rows[0];
  if (!b.publik) {
    if (!req.user) throw new AppError('Silakan masuk terlebih dahulu.', 401);
    if (req.user.role !== 'admin' && req.user.id !== b.pengguna_id) throw new AppError('Anda tidak memiliki akses ke file ini.', 403);
  }
  res.set('Content-Type', b.mime);
  res.set('Cache-Control', b.publik ? 'public, max-age=86400' : 'private, max-age=300');
  res.send(b.data);
});

module.exports = { unggah, tampilkan };
