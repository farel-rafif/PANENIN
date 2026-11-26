const bcrypt = require('bcrypt');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, teks } = require('../utils/validasi');
const { dataAman } = require('../utils/pengguna');

const ubahProfil = h(async (req, res) => {
  wajib(req.body, { nama: 'Nama' });
  const { nama, no_telepon, alamat, kota, nama_bisnis, jenis_bisnis } = req.body;
  const buyer = req.user.role === 'buyer';
  const r = await pool.query(
    `UPDATE pengguna SET nama=$2, no_telepon=$3, alamat=$4, kota=$5,
       nama_bisnis = CASE WHEN $6 THEN $7 ELSE nama_bisnis END,
       jenis_bisnis = CASE WHEN $6 THEN $8 ELSE jenis_bisnis END
     WHERE id=$1 RETURNING *`,
    [req.user.id, nama.trim(), teks(no_telepon), teks(alamat), teks(kota), buyer, teks(nama_bisnis), teks(jenis_bisnis)]
  );
  res.json({ pesan: 'Profil berhasil disimpan.', pengguna: dataAman(r.rows[0]) });
});

const ubahPassword = h(async (req, res) => {
  const { password_lama, password_baru } = req.body;
  if (!password_lama || !password_baru) throw new AppError('Kata sandi lama dan baru wajib diisi.');
  if (String(password_baru).length < 8) throw new AppError('Kata sandi baru minimal 8 karakter.');
  const r = await pool.query('SELECT password_hash FROM pengguna WHERE id = $1', [req.user.id]);
  if (!(await bcrypt.compare(password_lama, r.rows[0].password_hash))) throw new AppError('Kata sandi lama salah.', 400);
  await pool.query('UPDATE pengguna SET password_hash = $2 WHERE id = $1', [req.user.id, await bcrypt.hash(password_baru, 10)]);
  res.json({ pesan: 'Kata sandi berhasil diubah.' });
});

module.exports = { ubahProfil, ubahPassword };
