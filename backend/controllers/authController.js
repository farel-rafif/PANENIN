const bcrypt = require('bcrypt');
const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { buatToken } = require('../utils/token');
const { dataAman } = require('../utils/pengguna');
const { teks } = require('../utils/validasi');

const ROLE_PUBLIK = ['buyer', 'farmer'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const registrasi = h(async (req, res) => {
  const { nama, email, password, role, no_telepon, nama_bisnis, jenis_bisnis, kota } = req.body;

  if (!nama || !email || !password) throw new AppError('Nama, email, dan kata sandi wajib diisi.');
  if (!EMAIL_REGEX.test(email)) throw new AppError('Format email belum benar.');
  if (String(password).length < 8) throw new AppError('Kata sandi minimal 8 karakter.');

  const roleBaru = role || 'buyer';
  if (!ROLE_PUBLIK.includes(roleBaru)) throw new AppError('Pilih daftar sebagai pembeli atau petani.');

  const emailBersih = email.trim().toLowerCase();
  const sudahAda = await pool.query('SELECT 1 FROM pengguna WHERE email = $1', [emailBersih]);
  if (sudahAda.rowCount > 0) throw new AppError('Email ini sudah terdaftar.', 409);

  const hash = await bcrypt.hash(password, 10);
  const hasil = await pool.query(
    `INSERT INTO pengguna (nama, email, password_hash, role, no_telepon, kota, nama_bisnis, jenis_bisnis)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [nama.trim(), emailBersih, hash, roleBaru, teks(no_telepon), teks(kota),
      roleBaru === 'buyer' ? teks(nama_bisnis) : null, roleBaru === 'buyer' ? teks(jenis_bisnis) : null]
  );
  const pengguna = hasil.rows[0];

  if (roleBaru === 'farmer') {
    await pool.query('INSERT INTO petani (pengguna_id, nama_usaha, kota, kontak) VALUES ($1, $2, $3, $4)',
      [pengguna.id, pengguna.nama, pengguna.kota, pengguna.no_telepon]);
  }

  res.status(201).json({ pesan: 'Pendaftaran berhasil.', token: buatToken(pengguna), pengguna: dataAman(pengguna) });
});

const login = h(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email dan kata sandi wajib diisi.');

  const hasil = await pool.query('SELECT * FROM pengguna WHERE email = $1', [email.trim().toLowerCase()]);
  const pengguna = hasil.rows[0];
  const cocok = pengguna && (await bcrypt.compare(password, pengguna.password_hash));
  if (!cocok) throw new AppError('Email atau kata sandi salah.', 401);
  if (!pengguna.aktif) throw new AppError('Akun Anda dinonaktifkan. Hubungi admin PANENIN.', 403);

  res.json({ pesan: 'Berhasil masuk.', token: buatToken(pengguna), pengguna: dataAman(pengguna) });
});

const saya = h(async (req, res) => {
  const hasil = await pool.query('SELECT * FROM pengguna WHERE id = $1', [req.user.id]);
  if (!hasil.rowCount) throw new AppError('Akun tidak ditemukan.', 404);
  if (!hasil.rows[0].aktif) throw new AppError('Akun Anda dinonaktifkan.', 403);
  res.json({ pengguna: dataAman(hasil.rows[0]) });
});

module.exports = { registrasi, login, saya };
