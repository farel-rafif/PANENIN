const pool = require('../config/db');
const { dalamTransaksi } = require('../utils/dbTx');

// Query dasar pesanan lengkap (item, pengiriman, petani, pembeli, status pembayaran)
const SQL_PESANAN = `
SELECT ps.id, ps.transaksi_id, ps.status, ps.subtotal, ps.catatan, ps.dibuat_pada, ps.pembeli_id,
  t.kode, pt.id AS petani_id, pt.nama_usaha AS petani, pt.kontak AS kontak_petani,
  pt.alamat AS alamat_petani, pt.kota AS kota_petani, pt.pengguna_id AS petani_pengguna_id,
  u.nama AS pembeli, u.no_telepon AS telepon_pembeli,
  g.metode, g.nama_penerima, g.no_telepon AS telepon_penerima, g.alamat_tujuan, g.status AS status_pengiriman,
  pb.status AS status_pembayaran,
  COALESCE((
    SELECT json_agg(json_build_object(
      'produk_id', d.produk_id, 'nama', d.nama_produk, 'harga', d.harga_satuan, 'satuan', d.satuan,
      'jumlah', d.jumlah, 'subtotal', d.subtotal,
      'sudah_ulas', EXISTS (SELECT 1 FROM ulasan ul WHERE ul.pesanan_id = ps.id AND ul.produk_id = d.produk_id)
    ) ORDER BY d.id)
    FROM detail_pesanan d WHERE d.pesanan_id = ps.id
  ), '[]'::json) AS item
FROM pesanan ps
JOIN transaksi t ON t.id = ps.transaksi_id
JOIN pembayaran pb ON pb.transaksi_id = t.id
JOIN petani pt ON pt.id = ps.petani_id
JOIN pengguna u ON u.id = ps.pembeli_id
JOIN pengiriman g ON g.pesanan_id = ps.id`;

// Membatalkan transaksi dan mengembalikan stok. Hanya berlaku jika pembayaran belum terverifikasi.
async function batalkanTransaksi(client, transaksiId, catatan = null) {
  const r = await client.query(
    `UPDATE pembayaran SET status = 'dibatalkan', catatan_admin = COALESCE($2, catatan_admin)
     WHERE transaksi_id = $1 AND status IN ('menunggu_pembayaran', 'ditolak') RETURNING id`,
    [transaksiId, catatan]
  );
  if (!r.rowCount) return false;

  await client.query(
    `UPDATE stok_produk s SET jumlah = s.jumlah + d.jumlah, diperbarui_pada = NOW()
     FROM (
       SELECT dp.produk_id, SUM(dp.jumlah) AS jumlah
       FROM detail_pesanan dp JOIN pesanan ps ON ps.id = dp.pesanan_id
       WHERE ps.transaksi_id = $1 GROUP BY dp.produk_id
     ) d WHERE s.produk_id = d.produk_id`,
    [transaksiId]
  );
  await client.query(`UPDATE pesanan SET status = 'dibatalkan', diperbarui_pada = NOW() WHERE transaksi_id = $1`, [transaksiId]);
  await client.query(
    `UPDATE pengiriman SET status = 'dibatalkan', diperbarui_pada = NOW()
     WHERE pesanan_id IN (SELECT id FROM pesanan WHERE transaksi_id = $1)`,
    [transaksiId]
  );
  return true;
}

// Membatalkan otomatis transaksi yang melewati batas waktu pembayaran
async function kedaluwarsakan() {
  const { rows } = await pool.query(
    `SELECT transaksi_id FROM pembayaran
     WHERE status IN ('menunggu_pembayaran', 'ditolak') AND batas_bayar < NOW()`
  );
  for (const r of rows) {
    try {
      await dalamTransaksi((c) => batalkanTransaksi(c, r.transaksi_id, 'Kedaluwarsa: batas waktu pembayaran terlewati.'));
    } catch (e) {
      console.error('Gagal membatalkan transaksi kedaluwarsa:', e.message);
    }
  }
}

module.exports = { SQL_PESANAN, batalkanTransaksi, kedaluwarsakan };
