const pool = require('../config/db');
const AppError = require('../utils/AppError');
const h = require('../utils/asyncHandler');
const { wajib, angka, pilihan, teks } = require('../utils/validasi');
const { dalamTransaksi } = require('../utils/dbTx');
const { ambilPetaniSaya } = require('../services/petaniService');
const { catat } = require('../utils/log');

const EFEKTIF = `(CASE WHEN p.is_surplus AND p.harga_surplus IS NOT NULL THEN p.harga_surplus ELSE p.harga END)`;
const tambahFoto = (r) => ({ ...r, foto_url: r.foto_id ? `/api/berkas/${r.foto_id}` : null });

const KOLOM_KARTU = `
  p.id, p.nama, p.satuan, p.harga, p.is_surplus, p.harga_surplus, ${EFEKTIF} AS harga_efektif,
  p.foto_id, p.lokasi, p.min_pembelian, s.jumlah AS stok,
  k.nama AS kategori, k.slug AS kategori_slug, pt.id AS petani_id, pt.nama_usaha AS petani, pt.kota AS kota_petani,
  (SELECT ROUND(AVG(u.rating)::numeric, 1) FROM ulasan u WHERE u.produk_id = p.id) AS rating`;

const DARI = `FROM produk p
  JOIN petani pt ON pt.id = p.petani_id
  JOIN kategori k ON k.id = p.kategori_id
  JOIN stok_produk s ON s.produk_id = p.id`;

// ---------- Publik ----------
const daftarPublik = h(async (req, res) => {
  const { cari, kategori, min, max, surplus, petani, urut } = req.query;
  const per = Math.min(Math.max(Number(req.query.per) || 12, 1), 48);
  const halaman = Math.max(Number(req.query.halaman) || 1, 1);

  const kond = [`p.status = 'aktif'`, `pt.status_verifikasi = 'terverifikasi'`];
  const nilai = [];
  const tambah = (sql, v) => { nilai.push(v); kond.push(sql.replace('?', `$${nilai.length}`)); };

  if (cari) tambah('p.nama ILIKE ?', `%${cari}%`);
  if (kategori) {
    if (/^\d+$/.test(kategori)) tambah('k.id = ?', Number(kategori));
    else tambah('k.slug = ?', kategori);
  }
  if (min && Number.isFinite(Number(min))) tambah(`${EFEKTIF} >= ?`, Number(min));
  if (max && Number.isFinite(Number(max))) tambah(`${EFEKTIF} <= ?`, Number(max));
  if (surplus === '1') kond.push('p.is_surplus = TRUE AND p.harga_surplus IS NOT NULL');
  if (petani && /^\d+$/.test(petani)) tambah('p.petani_id = ?', Number(petani));

  const urutan = { termurah: `${EFEKTIF} ASC`, termahal: `${EFEKTIF} DESC`, terbaru: 'p.id DESC' }[urut] || 'p.id DESC';
  const where = `WHERE ${kond.join(' AND ')}`;

  const total = (await pool.query(`SELECT COUNT(*) AS n ${DARI} ${where}`, nilai)).rows[0].n;
  const r = await pool.query(
    `SELECT ${KOLOM_KARTU} ${DARI} ${where} ORDER BY ${urutan} LIMIT $${nilai.length + 1} OFFSET $${nilai.length + 2}`,
    [...nilai, per, (halaman - 1) * per]
  );
  res.json({ data: r.rows.map(tambahFoto), total, halaman, per });
});

const detail = h(async (req, res) => {
  const r = await pool.query(
    `SELECT ${KOLOM_KARTU}, p.deskripsi, pt.deskripsi AS deskripsi_petani
     ${DARI} WHERE p.id = $1 AND p.status = 'aktif' AND pt.status_verifikasi = 'terverifikasi'`,
    [req.params.id]
  );
  if (!r.rowCount) throw new AppError('Produk tidak ditemukan atau sudah tidak dijual.', 404);
  const ulasan = await pool.query(
    `SELECT ul.id, ul.rating, ul.komentar, ul.dibuat_pada, split_part(u.nama, ' ', 1) AS nama
     FROM ulasan ul JOIN pengguna u ON u.id = ul.pengguna_id
     WHERE ul.produk_id = $1 ORDER BY ul.id DESC LIMIT 20`,
    [req.params.id]
  );
  res.json({ data: tambahFoto(r.rows[0]), ulasan: ulasan.rows });
});

// ---------- Petani ----------
function bacaBody(b) {
  wajib(b, { nama: 'Nama hasil panen', kategori_id: 'Kategori', harga: 'Harga', stok: 'Jumlah stok' });
  const surplus = b.is_surplus === true || b.is_surplus === 'true';
  const harga = angka(b.harga, 'Harga', { min: 1, bulat: true });
  let hargaSurplus = null;
  if (surplus) {
    hargaSurplus = angka(b.harga_surplus, 'Harga surplus', { min: 1, bulat: true });
    if (hargaSurplus >= harga) throw new AppError('Harga surplus harus lebih murah dari harga biasa.');
  }
  return {
    nama: String(b.nama).trim().slice(0, 120),
    kategori_id: angka(b.kategori_id, 'Kategori', { min: 1, bulat: true }),
    deskripsi: teks(b.deskripsi),
    harga,
    satuan: pilihan(b.satuan || 'kg', ['kg', 'gram', 'ikat', 'buah', 'butir', 'liter', 'karung', 'ton'], 'Satuan'),
    stok: angka(b.stok, 'Jumlah stok', { min: 0 }),
    foto_id: b.foto_id ? angka(b.foto_id, 'Foto', { min: 1, bulat: true }) : null,
    lokasi: teks(b.lokasi),
    is_surplus: surplus,
    harga_surplus: hargaSurplus,
    min_pembelian: b.min_pembelian ? angka(b.min_pembelian, 'Minimal pembelian', { min: 0.01 }) : 1
  };
}

async function cekFoto(fotoId, penggunaId) {
  if (!fotoId) return;
  const f = await pool.query('SELECT pengguna_id FROM berkas WHERE id = $1', [fotoId]);
  if (!f.rowCount || f.rows[0].pengguna_id !== penggunaId) throw new AppError('Foto tidak valid. Silakan unggah ulang.');
}

const daftarSaya = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  const surplus = req.query.surplus === '1' ? 'AND p.is_surplus = TRUE' : '';
  const r = await pool.query(
    `SELECT p.*, ${EFEKTIF} AS harga_efektif, s.jumlah AS stok, k.nama AS kategori
     ${DARI} WHERE p.petani_id = $1 ${surplus} ORDER BY p.id DESC`,
    [pt.id]
  );
  res.json({ data: r.rows.map(tambahFoto), petani: pt });
});

const tambah = h(async (req, res) => {
  const pt = await ambilPetaniSaya(req.user.id);
  if (pt.status_verifikasi !== 'terverifikasi') {
    throw new AppError('Akun petani Anda belum terverifikasi. Lengkapi profil dan ajukan verifikasi terlebih dahulu.', 403);
  }
  const d = bacaBody(req.body);
  await cekFoto(d.foto_id, req.user.id);
  const baru = await dalamTransaksi(async (c) => {
    const r = await c.query(
      `INSERT INTO produk (petani_id, kategori_id, nama, deskripsi, harga, satuan, foto_id, lokasi, is_surplus, harga_surplus, min_pembelian)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [pt.id, d.kategori_id, d.nama, d.deskripsi, d.harga, d.satuan, d.foto_id, d.lokasi || pt.kota, d.is_surplus, d.harga_surplus, d.min_pembelian]
    );
    await c.query('INSERT INTO stok_produk (produk_id, jumlah) VALUES ($1, $2)', [r.rows[0].id, d.stok]);
    return r.rows[0];
  });
  res.status(201).json({ pesan: 'Produk berhasil disimpan.', data: baru });
});

async function produkMilik(id, penggunaId) {
  const pt = await ambilPetaniSaya(penggunaId);
  const r = await pool.query('SELECT * FROM produk WHERE id = $1 AND petani_id = $2', [id, pt.id]);
  if (!r.rowCount) throw new AppError('Produk tidak ditemukan.', 404);
  return r.rows[0];
}

const ubah = h(async (req, res) => {
  const lama = await produkMilik(req.params.id, req.user.id);
  const d = bacaBody(req.body);
  await cekFoto(d.foto_id, req.user.id);
  let status = lama.status;
  if (lama.status !== 'diblokir' && req.body.status) status = pilihan(req.body.status, ['aktif', 'nonaktif'], 'Status');
  await dalamTransaksi(async (c) => {
    await c.query(
      `UPDATE produk SET kategori_id=$2, nama=$3, deskripsi=$4, harga=$5, satuan=$6, foto_id=COALESCE($7, foto_id),
         lokasi=$8, is_surplus=$9, harga_surplus=$10, min_pembelian=$11, status=$12 WHERE id=$1`,
      [lama.id, d.kategori_id, d.nama, d.deskripsi, d.harga, d.satuan, d.foto_id, d.lokasi, d.is_surplus, d.harga_surplus, d.min_pembelian, status]
    );
    await c.query('UPDATE stok_produk SET jumlah=$2, diperbarui_pada=NOW() WHERE produk_id=$1', [lama.id, d.stok]);
  });
  res.json({ pesan: 'Produk berhasil diperbarui.' });
});

const ubahStok = h(async (req, res) => {
  const p = await produkMilik(req.params.id, req.user.id);
  const jumlah = angka(req.body.jumlah, 'Jumlah stok', { min: 0 });
  await pool.query('UPDATE stok_produk SET jumlah=$2, diperbarui_pada=NOW() WHERE produk_id=$1', [p.id, jumlah]);
  res.json({ pesan: 'Stok diperbarui.', jumlah });
});

const ubahStatus = h(async (req, res) => {
  const p = await produkMilik(req.params.id, req.user.id);
  if (p.status === 'diblokir') throw new AppError('Produk ini diblokir admin. Hubungi admin PANENIN.', 403);
  const status = pilihan(req.body.status, ['aktif', 'nonaktif'], 'Status');
  await pool.query('UPDATE produk SET status=$2 WHERE id=$1', [p.id, status]);
  res.json({ pesan: status === 'aktif' ? 'Produk ditampilkan kembali.' : 'Produk disembunyikan.' });
});

// ---------- Admin ----------
const daftarAdmin = h(async (req, res) => {
  const nilai = [];
  const kond = [];
  if (req.query.cari) { nilai.push(`%${req.query.cari}%`); kond.push(`p.nama ILIKE $${nilai.length}`); }
  if (req.query.status) { nilai.push(req.query.status); kond.push(`p.status = $${nilai.length}`); }
  const r = await pool.query(
    `SELECT p.id, p.nama, p.harga, p.satuan, p.is_surplus, p.status, s.jumlah AS stok, pt.nama_usaha AS petani, k.nama AS kategori
     ${DARI} ${kond.length ? 'WHERE ' + kond.join(' AND ') : ''} ORDER BY p.id DESC LIMIT 200`,
    nilai
  );
  res.json({ data: r.rows });
});

const statusAdmin = h(async (req, res) => {
  const status = pilihan(req.body.status, ['aktif', 'nonaktif', 'diblokir'], 'Status');
  const r = await pool.query('UPDATE produk SET status=$2 WHERE id=$1 RETURNING nama', [req.params.id, status]);
  if (!r.rowCount) throw new AppError('Produk tidak ditemukan.', 404);
  await catat(req.user.id, `produk_${status}`, r.rows[0].nama);
  res.json({ pesan: 'Status produk diperbarui.' });
});

module.exports = { daftarPublik, detail, daftarSaya, tambah, ubah, ubahStok, ubahStatus, daftarAdmin, statusAdmin };
