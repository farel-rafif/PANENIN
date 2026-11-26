const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, angka, pilihan, teks } = require('../utils/validasi');
const { dalamTransaksi } = require('../utils/dbTx');
const { ambilPetaniSaya } = require('../services/petaniService');
const { catat } = require('../utils/log');

const KOLOM = `d.id, d.nama_produk, d.deskripsi, d.jumlah, d.satuan, d.lokasi_ambil, d.batas_waktu, d.status, d.dibuat_pada,
  pt.id AS petani_id, pt.nama_usaha AS petani, pt.kota AS kota_petani`;

// ---------- Publik ----------
const daftarPublik = h(async (req, res) => {
  const r = await pool.query(
    `SELECT ${KOLOM} FROM donasi d JOIN petani pt ON pt.id = d.petani_id
     WHERE d.status = 'tersedia' AND d.jumlah > 0 AND (d.batas_waktu IS NULL OR d.batas_waktu >= CURRENT_DATE)
     ORDER BY d.id DESC`
  );
  res.json({ data: r.rows });
});

// ---------- Petani ----------
const daftarSaya = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  const r = await pool.query(`SELECT ${KOLOM} FROM donasi d JOIN petani pt ON pt.id = d.petani_id WHERE d.petani_id = $1 ORDER BY d.id DESC`, [pt.id]);
  res.json({ data: r.rows });
});

const tambah = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  if (pt.status_verifikasi !== 'terverifikasi') throw new AppError('Akun petani Anda belum terverifikasi.', 403);
  wajib(req.body, { nama_produk: 'Nama hasil panen', jumlah: 'Jumlah' });
  const jumlah = angka(req.body.jumlah, 'Jumlah', { min: 0.01 });
  const r = await pool.query(
    `INSERT INTO donasi (petani_id, nama_produk, deskripsi, jumlah, satuan, lokasi_ambil, batas_waktu)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [pt.id, req.body.nama_produk.trim(), teks(req.body.deskripsi), jumlah, teks(req.body.satuan) || 'kg',
      teks(req.body.lokasi_ambil) || pt.alamat, teks(req.body.batas_waktu)]
  );
  res.status(201).json({ pesan: 'Penawaran donasi dibuat.', id: r.rows[0].id });
});

const tutup = h(async (req, res) => {
  const nilai = [req.params.id];
  let syarat = '';
  if (req.user.role === 'farmer') {
    const pt = await ambilPetaniSaya(req.user.id);
    nilai.push(pt.id);
    syarat = 'AND petani_id = $2';
  }
  const r = await pool.query(`UPDATE donasi SET status='ditutup' WHERE id=$1 ${syarat} RETURNING nama_produk`, nilai);
  if (!r.rowCount) throw new AppError('Donasi tidak ditemukan.', 404);
  if (req.user.role === 'admin') await catat(req.user.id, 'donasi_ditutup', r.rows[0].nama_produk);
  res.json({ pesan: 'Penawaran donasi ditutup.' });
});

const permintaanMasuk = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  const r = await pool.query(
    `SELECT pd.id, pd.jumlah_diminta, pd.nama_komunitas, pd.no_telepon, pd.alasan, pd.status, pd.dibuat_pada,
       d.id AS donasi_id, d.nama_produk, d.satuan, u.nama AS pemohon
     FROM permintaan_donasi pd JOIN donasi d ON d.id = pd.donasi_id JOIN pengguna u ON u.id = pd.pengguna_id
     WHERE d.petani_id = $1 ORDER BY CASE pd.status WHEN 'menunggu' THEN 0 ELSE 1 END, pd.id DESC`,
    [pt.id]
  );
  res.json({ data: r.rows });
});

const ubahPermintaan = h(async (req, res) => {
  const status = pilihan(req.body.status, ['disetujui', 'ditolak', 'selesai'], 'Status');
  const pt = await ambilPetaniSaya(req.user.id);
  await dalamTransaksi(async (c) => {
    const pd = (await c.query(
      `SELECT pd.*, d.petani_id FROM permintaan_donasi pd JOIN donasi d ON d.id = pd.donasi_id WHERE pd.id = $1 FOR UPDATE OF pd`,
      [req.params.id]
    )).rows[0];
    if (!pd || pd.petani_id !== pt.id) throw new AppError('Permintaan tidak ditemukan.', 404);

    const boleh = { menunggu: ['disetujui', 'ditolak'], disetujui: ['selesai'] };
    if (!(boleh[pd.status] || []).includes(status)) throw new AppError('Status permintaan tidak dapat diubah ke pilihan tersebut.');

    if (status === 'disetujui') {
      const d = (await c.query('SELECT jumlah FROM donasi WHERE id = $1 FOR UPDATE', [pd.donasi_id])).rows[0];
      if (d.jumlah < pd.jumlah_diminta) throw new AppError('Jumlah donasi yang tersedia tidak cukup untuk permintaan ini.');
      await c.query(
        `UPDATE donasi SET jumlah = jumlah - $2, status = CASE WHEN jumlah - $2 <= 0 THEN 'habis' ELSE status END WHERE id = $1`,
        [pd.donasi_id, pd.jumlah_diminta]
      );
    }
    await c.query('UPDATE permintaan_donasi SET status = $2 WHERE id = $1', [pd.id, status]);
  });
  res.json({ pesan: 'Status permintaan diperbarui.' });
});

// ---------- Penerima (akun pembeli) ----------
const ajukan = h(async (req, res) => {
  wajib(req.body, { jumlah_diminta: 'Jumlah yang dibutuhkan', no_telepon: 'Nomor telepon', alasan: 'Keperluan' });
  const jumlah = angka(req.body.jumlah_diminta, 'Jumlah yang dibutuhkan', { min: 0.01 });
  const d = await pool.query(
    `SELECT jumlah, status, batas_waktu FROM donasi WHERE id = $1`, [req.params.id]);
  if (!d.rowCount || d.rows[0].status !== 'tersedia') throw new AppError('Donasi ini sudah tidak tersedia.', 404);
  if (jumlah > d.rows[0].jumlah) throw new AppError(`Jumlah yang tersedia hanya ${d.rows[0].jumlah}.`);
  const dobel = await pool.query(
    `SELECT 1 FROM permintaan_donasi WHERE donasi_id=$1 AND pengguna_id=$2 AND status IN ('menunggu','disetujui')`,
    [req.params.id, req.user.id]
  );
  if (dobel.rowCount) throw new AppError('Anda sudah mengajukan permintaan untuk donasi ini.', 409);
  await pool.query(
    `INSERT INTO permintaan_donasi (donasi_id, pengguna_id, jumlah_diminta, nama_komunitas, no_telepon, alasan) VALUES ($1,$2,$3,$4,$5,$6)`,
    [req.params.id, req.user.id, jumlah, teks(req.body.nama_komunitas), req.body.no_telepon.trim(), req.body.alasan.trim()]
  );
  res.status(201).json({ pesan: 'Permintaan terkirim. Petani akan menghubungi Anda.' });
});

const permintaanSaya = h(async (req, res) => {
  const r = await pool.query(
    `SELECT pd.id, pd.jumlah_diminta, pd.status, pd.dibuat_pada, d.nama_produk, d.satuan, d.lokasi_ambil,
       pt.nama_usaha AS petani, pt.kontak AS kontak_petani
     FROM permintaan_donasi pd JOIN donasi d ON d.id = pd.donasi_id JOIN petani pt ON pt.id = d.petani_id
     WHERE pd.pengguna_id = $1 ORDER BY pd.id DESC`,
    [req.user.id]
  );
  res.json({ data: r.rows });
});

// ---------- Admin ----------
const adminDaftar = h(async (req, res) => {
  const r = await pool.query(
    `SELECT ${KOLOM},
       (SELECT COUNT(*) FROM permintaan_donasi pd WHERE pd.donasi_id = d.id) AS jumlah_permintaan,
       (SELECT COUNT(*) FROM permintaan_donasi pd WHERE pd.donasi_id = d.id AND pd.status = 'selesai') AS jumlah_selesai
     FROM donasi d JOIN petani pt ON pt.id = d.petani_id ORDER BY d.id DESC LIMIT 200`
  );
  res.json({ data: r.rows });
});

module.exports = { daftarPublik, daftarSaya, tambah, tutup, permintaanMasuk, ubahPermintaan, ajukan, permintaanSaya, adminDaftar };
