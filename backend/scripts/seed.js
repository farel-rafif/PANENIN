// Mengisi data awal. Jalankan: npm run db:seed   (tambahkan --demo untuk data contoh)
require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../config/db');

const KATEGORI = [
  ['Sayuran', 'sayuran', '🥬'],
  ['Buah', 'buah', '🍊'],
  ['Beras', 'beras', '🌾'],
  ['Biji-bijian', 'biji-bijian', '🌽'],
  ['Umbi-umbian', 'umbi-umbian', '🥔'],
  ['Rempah', 'rempah', '🌶️'],
  ['Perkebunan', 'perkebunan', '🥥']
];

async function buatPengguna({ nama, email, password, role, kota }) {
  const ada = await pool.query('SELECT id FROM pengguna WHERE email = $1', [email]);
  if (ada.rowCount) return ada.rows[0].id;
  const hash = await bcrypt.hash(password, 10);
  const r = await pool.query(
    'INSERT INTO pengguna (nama, email, password_hash, role, kota) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    [nama, email, hash, role, kota || null]
  );
  return r.rows[0].id;
}

async function seedDasar() {
  for (const [nama, slug, ikon] of KATEGORI) {
    await pool.query(
      'INSERT INTO kategori (nama, slug, ikon) VALUES ($1,$2,$3) ON CONFLICT (slug) DO NOTHING',
      [nama, slug, ikon]
    );
  }
  console.log('Kategori siap.');

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.startsWith('ganti_')) {
    console.log('Akun admin dilewati: isi ADMIN_EMAIL dan ADMIN_PASSWORD di backend/.env lalu jalankan lagi.');
    return;
  }
  await buatPengguna({ nama: process.env.ADMIN_NAMA || 'Admin PANENIN', email, password, role: 'admin' });
  console.log(`Akun admin siap: ${email}`);
}

async function seedDemo() {
  const kat = Object.fromEntries((await pool.query('SELECT id, slug FROM kategori')).rows.map((k) => [k.slug, k.id]));
  const PASS = process.env.DEMO_PASSWORD;
  if (!PASS || PASS.length < 8 || PASS.startsWith('ganti_')) {
    throw new Error('Isi DEMO_PASSWORD di backend/.env (minimal 8 karakter) untuk membuat data demo.');
  }

  const petaniDemo = [
    { nama: 'Pak Budi', email: 'budi@demo.panenin.id', usaha: 'Kebun Pak Budi', kota: 'Padang', alamat: 'Jl. Raya Lubuk Minturun, Padang', kontak: '081200000001',
      produk: [
        ['Tomat Segar', 'sayuran', 12000, 'kg', 150, 'Tomat merah segar langsung dari kebun.', true, 8000],
        ['Cabai Merah Keriting', 'rempah', 45000, 'kg', 60, 'Cabai merah keriting pedas, dipanen pagi hari.', false, null],
        ['Bayam Hijau', 'sayuran', 6000, 'ikat', 80, 'Bayam hijau segar, bebas pestisida berlebih.', false, null]
      ] },
    { nama: 'Bu Siti', email: 'siti@demo.panenin.id', usaha: 'Tani Makmur Bu Siti', kota: 'Solok', alamat: 'Nagari Koto Baru, Solok', kontak: '081200000002',
      produk: [
        ['Beras Solok Pulen', 'beras', 16000, 'kg', 500, 'Beras pulen khas Solok, cocok untuk rumah tangga dan restoran.', false, null],
        ['Jeruk Siam', 'buah', 18000, 'kg', 100, 'Jeruk siam manis segar.', true, 12000],
        ['Singkong', 'umbi-umbian', 5000, 'kg', 200, 'Singkong segar untuk berbagai olahan.', false, null]
      ] }
  ];

  for (const pt of petaniDemo) {
    const uid = await buatPengguna({ nama: pt.nama, email: pt.email, password: PASS, role: 'farmer', kota: pt.kota });
    let p = await pool.query('SELECT id FROM petani WHERE pengguna_id = $1', [uid]);
    if (!p.rowCount) p = await pool.query('INSERT INTO petani (pengguna_id, nama_usaha) VALUES ($1,$2) RETURNING id', [uid, pt.usaha]);
    const petaniId = p.rows[0].id;
    await pool.query(
      `UPDATE petani SET nama_usaha=$2, deskripsi=$3, alamat=$4, kota=$5, kontak=$6, status_verifikasi='terverifikasi' WHERE id=$1`,
      [petaniId, pt.usaha, `${pt.usaha} menjual hasil panen segar langsung dari kebun. (Data simulasi untuk demonstrasi.)`, pt.alamat, pt.kota, pt.kontak]
    );
    for (const [nama, slug, harga, satuan, stok, desk, surplus, hs] of pt.produk) {
      const ada = await pool.query('SELECT id FROM produk WHERE petani_id=$1 AND nama=$2', [petaniId, nama]);
      if (ada.rowCount) continue;
      const r = await pool.query(
        `INSERT INTO produk (petani_id, kategori_id, nama, deskripsi, harga, satuan, lokasi, is_surplus, harga_surplus)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
        [petaniId, kat[slug], nama, desk + ' (Data simulasi.)', harga, satuan, pt.kota, surplus, hs]
      );
      await pool.query('INSERT INTO stok_produk (produk_id, jumlah) VALUES ($1,$2)', [r.rows[0].id, stok]);
    }
    const donasiAda = await pool.query('SELECT 1 FROM donasi WHERE petani_id=$1', [petaniId]);
    if (!donasiAda.rowCount) {
      await pool.query(
        `INSERT INTO donasi (petani_id, nama_produk, deskripsi, jumlah, satuan, lokasi_ambil, batas_waktu)
         VALUES ($1,$2,$3,$4,'kg',$5, CURRENT_DATE + 14)`,
        [petaniId, pt.produk[0][0], 'Masih layak konsumsi, hanya bentuknya kurang sempurna. (Data simulasi.)', 20, pt.alamat]
      );
    }
  }

  await buatPengguna({ nama: 'Pembeli Demo', email: 'pembeli@demo.panenin.id', password: PASS, role: 'buyer', kota: 'Padang' });
  console.log('Data demo (SIMULASI) siap. Akun: budi@demo.panenin.id, siti@demo.panenin.id (petani), pembeli@demo.panenin.id (pembeli). Kata sandi sesuai DEMO_PASSWORD.');
}

(async () => {
  await seedDasar();
  if (process.argv.includes('--demo')) await seedDemo();
  await pool.end();
})().catch((e) => { console.error('Seed gagal:', e.message); process.exit(1); });
