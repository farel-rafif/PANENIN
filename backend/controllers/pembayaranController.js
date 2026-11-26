const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, pilihan, teks, angka } = require('../utils/validasi');
const { dalamTransaksi } = require('../utils/dbTx');
const { kedaluwarsakan } = require('../services/pesananService');
const { catat } = require('../utils/log');

const rekening = h(async (req, res) => {
  res.json({
    bank: process.env.REKENING_BANK || 'BCA',
    nomor: process.env.REKENING_NOMOR || '0000000000',
    atas_nama: process.env.REKENING_ATAS_NAMA || 'PANENIN'
  });
});

// Pembeli mengunggah bukti transfer (file diunggah dulu lewat /api/berkas)
const unggahBukti = h(async (req, res) => {
  wajib(req.body, { bukti_id: 'Foto bukti transfer', nama_pengirim: 'Nama pemilik rekening pengirim' });
  const buktiId = angka(req.body.bukti_id, 'Bukti transfer', { min: 1, bulat: true });
  await kedaluwarsakan();

  const f = await pool.query('SELECT pengguna_id FROM berkas WHERE id = $1', [buktiId]);
  if (!f.rowCount || f.rows[0].pengguna_id !== req.user.id) throw new AppError('Bukti transfer tidak valid. Silakan unggah ulang.');

  const t = await pool.query(
    `SELECT t.pembeli_id, pb.status FROM transaksi t JOIN pembayaran pb ON pb.transaksi_id = t.id WHERE t.id = $1`,
    [req.params.id]
  );
  if (!t.rowCount || t.rows[0].pembeli_id !== req.user.id) throw new AppError('Transaksi tidak ditemukan.', 404);
  if (!['menunggu_pembayaran', 'ditolak'].includes(t.rows[0].status)) {
    throw new AppError('Bukti pembayaran tidak dapat dikirim untuk transaksi dengan status ini.');
  }

  await pool.query(
    `UPDATE pembayaran SET status='menunggu_verifikasi', bukti_id=$2, nama_pengirim=$3, dibayar_pada=NOW(), catatan_admin=NULL
     WHERE transaksi_id=$1`,
    [req.params.id, buktiId, req.body.nama_pengirim.trim()]
  );
  res.json({ pesan: 'Bukti pembayaran terkirim. Admin akan memeriksanya.' });
});

const adminDaftar = h(async (req, res) => {
  await kedaluwarsakan();
  const nilai = [];
  let where = '';
  if (req.query.status) { nilai.push(req.query.status); where = 'WHERE pb.status = $1'; }
  const r = await pool.query(
    `SELECT pb.id, pb.transaksi_id, pb.jumlah, pb.status, pb.bukti_id, pb.nama_pengirim, pb.catatan_admin,
       pb.batas_bayar, pb.dibayar_pada, pb.diverifikasi_pada, t.kode, t.dibuat_pada, u.nama AS pembeli, u.email AS email_pembeli
     FROM pembayaran pb JOIN transaksi t ON t.id = pb.transaksi_id JOIN pengguna u ON u.id = t.pembeli_id
     ${where}
     ORDER BY CASE pb.status WHEN 'menunggu_verifikasi' THEN 0 ELSE 1 END, pb.id DESC LIMIT 200`,
    nilai
  );
  res.json({ data: r.rows });
});

const adminVerifikasi = h(async (req, res) => {
  const aksi = pilihan(req.body.aksi, ['setujui', 'tolak'], 'Aksi');
  const catatan = teks(req.body.catatan);
  if (aksi === 'tolak' && !catatan) throw new AppError('Tuliskan alasan penolakan agar pembeli tahu apa yang harus diperbaiki.');

  await dalamTransaksi(async (c) => {
    const pb = (await c.query('SELECT * FROM pembayaran WHERE id = $1 FOR UPDATE', [req.params.id])).rows[0];
    if (!pb) throw new AppError('Pembayaran tidak ditemukan.', 404);
    if (pb.status !== 'menunggu_verifikasi') throw new AppError('Pembayaran ini tidak sedang menunggu verifikasi.');

    if (aksi === 'setujui') {
      await c.query(
        `UPDATE pembayaran SET status='terverifikasi', diverifikasi_oleh=$2, diverifikasi_pada=NOW(), catatan_admin=$3 WHERE id=$1`,
        [pb.id, req.user.id, catatan]
      );
      await c.query(`UPDATE pesanan SET status='diproses', diperbarui_pada=NOW() WHERE transaksi_id=$1 AND status='menunggu_pembayaran'`, [pb.transaksi_id]);
    } else {
      await c.query(
        `UPDATE pembayaran SET status='ditolak', diverifikasi_oleh=$2, diverifikasi_pada=NOW(), catatan_admin=$3 WHERE id=$1`,
        [pb.id, req.user.id, catatan]
      );
    }
    await catat(req.user.id, `pembayaran_${aksi === 'setujui' ? 'terverifikasi' : 'ditolak'}`, `transaksi #${pb.transaksi_id}`, c);
  });
  res.json({ pesan: aksi === 'setujui' ? 'Pembayaran terverifikasi. Pesanan diteruskan ke petani.' : 'Pembayaran ditolak.' });
});

module.exports = { rekening, unggahBukti, adminDaftar, adminVerifikasi };
