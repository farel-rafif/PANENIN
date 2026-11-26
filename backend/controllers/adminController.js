const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { kedaluwarsakan } = require('../services/pesananService');
const { catat } = require('../utils/log');

const statistik = h(async (req, res) => {
  await kedaluwarsakan();
  const q = async (sql) => (await pool.query(sql)).rows[0];
  const [pengguna, petani, produk, pembayaran, pesanan, donasi, pengaduan] = await Promise.all([
    q(`SELECT COUNT(*) FILTER (WHERE role='buyer') AS pembeli, COUNT(*) FILTER (WHERE role='farmer') AS petani FROM pengguna`),
    q(`SELECT COUNT(*) FILTER (WHERE status_verifikasi='menunggu') AS menunggu, COUNT(*) FILTER (WHERE status_verifikasi='terverifikasi') AS terverifikasi FROM petani`),
    q(`SELECT COUNT(*) FILTER (WHERE status='aktif') AS aktif, COUNT(*) FILTER (WHERE is_surplus AND status='aktif') AS surplus FROM produk`),
    q(`SELECT COUNT(*) FILTER (WHERE status='menunggu_verifikasi') AS perlu_verifikasi,
         COALESCE(SUM(jumlah) FILTER (WHERE status='terverifikasi'), 0) AS omzet FROM pembayaran`),
    q(`SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status='selesai') AS selesai FROM pesanan`),
    q(`SELECT COUNT(*) FILTER (WHERE status='tersedia') AS tersedia FROM donasi`),
    q(`SELECT COUNT(*) FILTER (WHERE status='baru') AS baru FROM pengaduan`)
  ]);
  res.json({ pengguna, petani, produk, pembayaran, pesanan, donasi, pengaduan });
});

const laporan = h(async (req, res) => {
  const harian = await pool.query(
    `SELECT to_char(diverifikasi_pada, 'YYYY-MM-DD') AS tanggal, COUNT(*) AS transaksi, SUM(jumlah) AS omzet
     FROM pembayaran WHERE status = 'terverifikasi' AND diverifikasi_pada >= NOW() - INTERVAL '14 days'
     GROUP BY 1 ORDER BY 1 DESC`
  );
  const terlaris = await pool.query(
    `SELECT d.nama_produk AS nama, d.satuan, SUM(d.jumlah) AS terjual, SUM(d.subtotal) AS pendapatan
     FROM detail_pesanan d JOIN pesanan ps ON ps.id = d.pesanan_id
     WHERE ps.status IN ('diproses','dikirim','siap_diambil','selesai')
     GROUP BY d.nama_produk, d.satuan ORDER BY pendapatan DESC LIMIT 10`
  );
  const log = await pool.query(
    `SELECT l.id, l.aksi, l.detail, l.dibuat_pada, u.nama AS pelaku
     FROM log_aktivitas l LEFT JOIN pengguna u ON u.id = l.pengguna_id ORDER BY l.id DESC LIMIT 50`
  );
  res.json({ harian: harian.rows, terlaris: terlaris.rows, log: log.rows });
});

const daftarPengguna = h(async (req, res) => {
  const nilai = [];
  const kond = [];
  if (req.query.role) { nilai.push(req.query.role); kond.push(`role = $${nilai.length}`); }
  if (req.query.cari) { nilai.push(`%${req.query.cari}%`); kond.push(`(nama ILIKE $${nilai.length} OR email ILIKE $${nilai.length})`); }
  const r = await pool.query(
    `SELECT id, nama, email, role, no_telepon, kota, nama_bisnis, aktif, dibuat_pada FROM pengguna
     ${kond.length ? 'WHERE ' + kond.join(' AND ') : ''} ORDER BY id DESC LIMIT 200`,
    nilai
  );
  res.json({ data: r.rows });
});

const ubahAktif = h(async (req, res) => {
  const aktif = req.body.aktif === true;
  if (Number(req.params.id) === req.user.id) throw new AppError('Anda tidak dapat menonaktifkan akun sendiri.');
  const r = await pool.query(`UPDATE pengguna SET aktif=$2 WHERE id=$1 AND role <> 'admin' RETURNING email`, [req.params.id, aktif]);
  if (!r.rowCount) throw new AppError('Pengguna tidak ditemukan atau berstatus admin.', 404);
  await catat(req.user.id, aktif ? 'pengguna_diaktifkan' : 'pengguna_dinonaktifkan', r.rows[0].email);
  res.json({ pesan: aktif ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.' });
});

module.exports = { statistik, laporan, daftarPengguna, ubahAktif };
