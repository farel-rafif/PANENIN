const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, pilihan, teks } = require('../utils/validasi');
const { ambilPetaniSaya } = require('../services/petaniService');
const { catat } = require('../utils/log');

const profilSaya = h(async (req, res) => {
  res.json({ data: await ambilPetaniSaya(req.user.id) });
});

const perbaruiSaya = h(async (req, res) => {
  wajib(req.body, { nama_usaha: 'Nama usaha tani' });
  const p = await ambilPetaniSaya(req.user.id);
  const { nama_usaha, deskripsi, alamat, kota, kontak } = req.body;
  const r = await pool.query(
    'UPDATE petani SET nama_usaha=$2, deskripsi=$3, alamat=$4, kota=$5, kontak=$6 WHERE id=$1 RETURNING *',
    [p.id, nama_usaha.trim(), teks(deskripsi), teks(alamat), teks(kota), teks(kontak)]
  );
  res.json({ pesan: 'Profil petani disimpan.', data: r.rows[0] });
});

const ajukanVerifikasi = h(async (req, res) => {
  const p = await ambilPetaniSaya(req.user.id);
  if (!['belum', 'ditolak'].includes(p.status_verifikasi)) {
    throw new AppError('Akun Anda sudah diajukan atau sudah terverifikasi.');
  }
  if (!p.alamat || !p.kota || !p.kontak) {
    throw new AppError('Lengkapi alamat, kota, dan nomor kontak pada profil sebelum mengajukan verifikasi.');
  }
  const r = await pool.query(`UPDATE petani SET status_verifikasi='menunggu', catatan_admin=NULL WHERE id=$1 RETURNING *`, [p.id]);
  await catat(req.user.id, 'petani_ajukan_verifikasi', p.nama_usaha);
  res.json({ pesan: 'Pengajuan verifikasi terkirim. Admin akan memeriksanya.', data: r.rows[0] });
});

const publik = h(async (req, res) => {
  const r = await pool.query(
    `SELECT pt.id, pt.nama_usaha, pt.deskripsi, pt.kota,
       (SELECT COUNT(*) FROM produk WHERE petani_id = pt.id AND status = 'aktif') AS jumlah_produk
     FROM petani pt WHERE pt.id = $1 AND pt.status_verifikasi = 'terverifikasi'`,
    [req.params.id]
  );
  if (!r.rowCount) throw new AppError('Petani tidak ditemukan.', 404);
  res.json({ data: r.rows[0] });
});

const adminDaftar = h(async (req, res) => {
  const nilai = [];
  let where = '';
  if (req.query.status) { nilai.push(req.query.status); where = 'WHERE pt.status_verifikasi = $1'; }
  const r = await pool.query(
    `SELECT pt.*, u.nama, u.email FROM petani pt JOIN pengguna u ON u.id = pt.pengguna_id ${where}
     ORDER BY CASE pt.status_verifikasi WHEN 'menunggu' THEN 0 ELSE 1 END, pt.id DESC`,
    nilai
  );
  res.json({ data: r.rows });
});

const adminVerifikasi = h(async (req, res) => {
  const status = pilihan(req.body.status, ['terverifikasi', 'ditolak'], 'Status');
  if (status === 'ditolak' && !teks(req.body.catatan)) throw new AppError('Tuliskan alasan penolakan agar petani tahu apa yang perlu diperbaiki.');
  const r = await pool.query('UPDATE petani SET status_verifikasi=$2, catatan_admin=$3 WHERE id=$1 RETURNING *',
    [req.params.id, status, teks(req.body.catatan)]);
  if (!r.rowCount) throw new AppError('Petani tidak ditemukan.', 404);
  await catat(req.user.id, `petani_${status}`, r.rows[0].nama_usaha);
  res.json({ pesan: 'Status verifikasi diperbarui.', data: r.rows[0] });
});

module.exports = { profilSaya, perbaruiSaya, ajukanVerifikasi, publik, adminDaftar, adminVerifikasi };
