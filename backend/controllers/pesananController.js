const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, pilihan, teks } = require('../utils/validasi');
const { dalamTransaksi } = require('../utils/dbTx');
const { SQL_PESANAN, batalkanTransaksi, kedaluwarsakan } = require('../services/pesananService');
const { ambilPetaniSaya } = require('../services/petaniService');
const { catat } = require('../utils/log');

const METODE = ['antar_petani', 'ambil_langsung'];
const EFEKTIF = `(CASE WHEN p.is_surplus AND p.harga_surplus IS NOT NULL THEN p.harga_surplus ELSE p.harga END)`;

function buatKode() {
  const t = new Date();
  const tgl = `${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}`;
  return `PNN-${tgl}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

// ---------- Pembeli ----------
const checkout = h(async (req, res) => {
  wajib(req.body, { nama_penerima: 'Nama penerima', no_telepon: 'Nomor telepon' });
  const { nama_penerima, no_telepon, alamat, catatan } = req.body;
  const metode = req.body.metode || {};
  await kedaluwarsakan();

  const hasil = await dalamTransaksi(async (c) => {
    const items = (await c.query(
      `SELECT dk.produk_id, dk.jumlah, p.nama, p.satuan, p.petani_id, p.status, p.min_pembelian, p.is_surplus, p.harga_surplus,
         ${EFEKTIF} AS harga, s.jumlah AS stok, pt.status_verifikasi
       FROM keranjang k
       JOIN detail_keranjang dk ON dk.keranjang_id = k.id
       JOIN produk p ON p.id = dk.produk_id
       JOIN stok_produk s ON s.produk_id = p.id
       JOIN petani pt ON pt.id = p.petani_id
       WHERE k.pengguna_id = $1 ORDER BY p.id FOR UPDATE OF s`,
      [req.user.id]
    )).rows;
    if (!items.length) throw new AppError('Keranjang Anda masih kosong.');

    const grup = new Map();
    for (const i of items) {
      if (i.status !== 'aktif' || i.status_verifikasi !== 'terverifikasi') throw new AppError(`${i.nama} sudah tidak dijual. Hapus dari keranjang.`);
      if (i.jumlah > i.stok) throw new AppError(`Stok ${i.nama} tinggal ${i.stok} ${i.satuan}. Kurangi jumlahnya.`);
      if (i.jumlah < i.min_pembelian) throw new AppError(`Minimal pembelian ${i.nama} adalah ${i.min_pembelian} ${i.satuan}.`);
      if (!grup.has(i.petani_id)) grup.set(i.petani_id, []);
      grup.get(i.petani_id).push(i);
    }

    for (const pid of grup.keys()) {
      pilihan(metode[pid], METODE, 'Metode pengiriman');
      if (metode[pid] === 'antar_petani' && !teks(alamat)) throw new AppError('Alamat pengantaran wajib diisi untuk pengiriman oleh petani.');
    }

    let total = 0;
    const hitung = new Map();
    for (const [pid, daftar] of grup) {
      const sub = daftar.reduce((a, i) => a + Math.round(i.harga * i.jumlah), 0);
      hitung.set(pid, sub);
      total += sub;
    }

    const trx = (await c.query('INSERT INTO transaksi (kode, pembeli_id, total) VALUES ($1,$2,$3) RETURNING id, kode',
      [buatKode(), req.user.id, total])).rows[0];
    await c.query(`INSERT INTO pembayaran (transaksi_id, jumlah, batas_bayar) VALUES ($1,$2, NOW() + INTERVAL '24 hours')`, [trx.id, total]);

    for (const [pid, daftar] of grup) {
      const ps = (await c.query(
        'INSERT INTO pesanan (transaksi_id, petani_id, pembeli_id, subtotal, catatan) VALUES ($1,$2,$3,$4,$5) RETURNING id',
        [trx.id, pid, req.user.id, hitung.get(pid), teks(catatan)]
      )).rows[0];
      for (const i of daftar) {
        await c.query(
          `INSERT INTO detail_pesanan (pesanan_id, produk_id, nama_produk, harga_satuan, satuan, jumlah, subtotal, surplus)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [ps.id, i.produk_id, i.nama, i.harga, i.satuan, i.jumlah, Math.round(i.harga * i.jumlah), Boolean(i.is_surplus && i.harga_surplus !== null)]
        );
        await c.query('UPDATE stok_produk SET jumlah = jumlah - $2, diperbarui_pada = NOW() WHERE produk_id = $1', [i.produk_id, i.jumlah]);
      }
      await c.query(
        `INSERT INTO pengiriman (pesanan_id, metode, nama_penerima, no_telepon, alamat_tujuan) VALUES ($1,$2,$3,$4,$5)`,
        [ps.id, metode[pid], nama_penerima.trim(), no_telepon.trim(), metode[pid] === 'antar_petani' ? teks(alamat) : null]
      );
    }

    await c.query('DELETE FROM detail_keranjang WHERE keranjang_id IN (SELECT id FROM keranjang WHERE pengguna_id = $1)', [req.user.id]);
    return trx;
  });

  res.status(201).json({ pesan: 'Pesanan dibuat. Silakan lakukan pembayaran.', transaksi_id: hasil.id, kode: hasil.kode });
});

const daftarSaya = h(async (req, res) => {
  await kedaluwarsakan();
  const r = await pool.query(
    `SELECT t.id, t.kode, t.total, t.dibuat_pada, pb.status AS status_pembayaran, pb.batas_bayar,
       COALESCE((SELECT json_agg(json_build_object('id', ps.id, 'petani', pt.nama_usaha, 'status', ps.status, 'subtotal', ps.subtotal) ORDER BY ps.id)
         FROM pesanan ps JOIN petani pt ON pt.id = ps.petani_id WHERE ps.transaksi_id = t.id), '[]'::json) AS pesanan
     FROM transaksi t JOIN pembayaran pb ON pb.transaksi_id = t.id
     WHERE t.pembeli_id = $1 ORDER BY t.id DESC`,
    [req.user.id]
  );
  res.json({ data: r.rows });
});

const detailTransaksi = h(async (req, res) => {
  await kedaluwarsakan();
  const t = await pool.query(
    `SELECT t.id, t.kode, t.total, t.dibuat_pada, t.pembeli_id,
       pb.id AS pembayaran_id, pb.status AS status_pembayaran, pb.bukti_id, pb.nama_pengirim, pb.catatan_admin, pb.batas_bayar, pb.dibayar_pada
     FROM transaksi t JOIN pembayaran pb ON pb.transaksi_id = t.id WHERE t.id = $1`,
    [req.params.id]
  );
  if (!t.rowCount) throw new AppError('Transaksi tidak ditemukan.', 404);
  if (t.rows[0].pembeli_id !== req.user.id && req.user.role !== 'admin') throw new AppError('Anda tidak memiliki akses ke transaksi ini.', 403);
  const pesanan = await pool.query(`${SQL_PESANAN} WHERE ps.transaksi_id = $1 ORDER BY ps.id`, [req.params.id]);
  res.json({ data: t.rows[0], pesanan: pesanan.rows });
});

const batalkan = h(async (req, res) => {
  const t = await pool.query('SELECT pembeli_id FROM transaksi WHERE id = $1', [req.params.id]);
  if (!t.rowCount || t.rows[0].pembeli_id !== req.user.id) throw new AppError('Transaksi tidak ditemukan.', 404);
  const ok = await dalamTransaksi((c) => batalkanTransaksi(c, req.params.id, 'Dibatalkan oleh pembeli.'));
  if (!ok) throw new AppError('Transaksi ini tidak bisa dibatalkan lagi karena pembayaran sedang diperiksa atau sudah selesai.');
  res.json({ pesan: 'Transaksi dibatalkan. Stok dikembalikan.' });
});

// ---------- Petani ----------
const masuk = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  const nilai = [pt.id];
  let tambahan = '';
  if (req.query.status) { nilai.push(req.query.status); tambahan = `AND ps.status = $2`; }
  const r = await pool.query(
    `${SQL_PESANAN} WHERE ps.petani_id = $1 AND ps.status NOT IN ('menunggu_pembayaran', 'dibatalkan') ${tambahan} ORDER BY ps.id DESC`,
    nilai
  );
  res.json({ data: r.rows });
});

const ringkasanPenjualan = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  const ringkas = await pool.query(
    `SELECT
       COALESCE(SUM(subtotal) FILTER (WHERE status = 'selesai'), 0) AS pendapatan,
       COALESCE(SUM(subtotal) FILTER (WHERE status IN ('diproses','dikirim','siap_diambil')), 0) AS dalam_proses,
       COUNT(*) FILTER (WHERE status = 'selesai') AS pesanan_selesai,
       COUNT(*) FILTER (WHERE status = 'diproses') AS perlu_diproses
     FROM pesanan WHERE petani_id = $1`,
    [pt.id]
  );
  const produk = await pool.query(
    `SELECT d.nama_produk AS nama, d.satuan, SUM(d.jumlah) AS terjual, SUM(d.subtotal) AS pendapatan
     FROM detail_pesanan d JOIN pesanan ps ON ps.id = d.pesanan_id
     WHERE ps.petani_id = $1 AND ps.status = 'selesai'
     GROUP BY d.nama_produk, d.satuan ORDER BY pendapatan DESC LIMIT 10`,
    [pt.id]
  );
  res.json({ ringkasan: ringkas.rows[0], produk: produk.rows });
});

// ---------- Petani & pembeli ----------
const ubahStatus = h(async (req, res) => {
  const status = pilihan(req.body.status, ['dikirim', 'siap_diambil', 'selesai'], 'Status');
  const r = await pool.query(`${SQL_PESANAN} WHERE ps.id = $1`, [req.params.id]);
  const ps = r.rows[0];
  if (!ps) throw new AppError('Pesanan tidak ditemukan.', 404);

  const sebagaiPetani = req.user.role === 'farmer' && ps.petani_pengguna_id === req.user.id;
  const sebagaiPembeli = req.user.role === 'buyer' && ps.pembeli_id === req.user.id;
  if (!sebagaiPetani && !sebagaiPembeli) throw new AppError('Anda tidak memiliki akses ke pesanan ini.', 403);
  if (sebagaiPembeli && status !== 'selesai') throw new AppError('Pembeli hanya dapat mengonfirmasi pesanan diterima.', 403);

  if (status === 'selesai') {
    if (!['dikirim', 'siap_diambil'].includes(ps.status)) throw new AppError('Pesanan belum dikirim atau siap diambil.');
  } else if (ps.status !== 'diproses') {
    throw new AppError('Pesanan harus berstatus "Diproses" terlebih dahulu.');
  } else if (status === 'dikirim' && ps.metode !== 'antar_petani') {
    throw new AppError('Pesanan ini diambil sendiri oleh pembeli. Pilih "Siap diambil".');
  } else if (status === 'siap_diambil' && ps.metode !== 'ambil_langsung') {
    throw new AppError('Pesanan ini diantar oleh petani. Pilih "Dikirim".');
  }

  await dalamTransaksi(async (c) => {
    await c.query('UPDATE pesanan SET status=$2, diperbarui_pada=NOW() WHERE id=$1', [ps.id, status]);
    await c.query('UPDATE pengiriman SET status=$2, diperbarui_pada=NOW() WHERE pesanan_id=$1', [ps.id, status]);
  });
  res.json({ pesan: 'Status pesanan diperbarui.' });
});

module.exports = { checkout, daftarSaya, detailTransaksi, batalkan, masuk, ringkasanPenjualan, ubahStatus };
