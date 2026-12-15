const pool = require('../config/db');
const h = require('../utils/asyncHandler');

// Indikator dampak sosial dan ekonomi. Seluruh angka dihitung langsung dari basis data (bukan target atau estimasi).
const ringkas = h(async (req, res) => {
  const [petani, ekonomi, surplus, donasiVolume, donasiPermintaan, donasiTawaran] = await Promise.all([
    pool.query(`SELECT COUNT(*) FILTER (WHERE status_verifikasi = 'terverifikasi') AS terverifikasi FROM petani`),
    pool.query(
      `SELECT COUNT(*) AS pesanan_selesai, COALESCE(SUM(subtotal), 0) AS nilai,
         COUNT(DISTINCT petani_id) AS petani_terbayar
       FROM pesanan WHERE status = 'selesai'`
    ),
    pool.query(
      `SELECT d.satuan, SUM(d.jumlah) AS total
       FROM detail_pesanan d JOIN pesanan ps ON ps.id = d.pesanan_id
       WHERE d.surplus AND ps.status IN ('diproses', 'dikirim', 'siap_diambil', 'selesai')
       GROUP BY d.satuan ORDER BY total DESC`
    ),
    pool.query(
      `SELECT d.satuan, SUM(pd.jumlah_diminta) AS total
       FROM permintaan_donasi pd JOIN donasi d ON d.id = pd.donasi_id
       WHERE pd.status = 'selesai' GROUP BY d.satuan ORDER BY total DESC`
    ),
    pool.query(
      `SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status = 'selesai') AS selesai,
         COUNT(DISTINCT pengguna_id) FILTER (WHERE status = 'selesai') AS penerima
       FROM permintaan_donasi`
    ),
    pool.query(`SELECT COUNT(*) AS total FROM donasi`)
  ]);

  res.json({
    dihitung_pada: new Date().toISOString(),
    petani_terverifikasi: petani.rows[0].terverifikasi,
    penjualan_langsung: ekonomi.rows[0],
    surplus_terjual: surplus.rows,
    donasi: {
      penawaran: donasiTawaran.rows[0].total,
      permintaan_total: donasiPermintaan.rows[0].total,
      permintaan_selesai: donasiPermintaan.rows[0].selesai,
      penerima: donasiPermintaan.rows[0].penerima,
      tersalurkan: donasiVolume.rows
    }
  });
});

module.exports = { ringkas };
