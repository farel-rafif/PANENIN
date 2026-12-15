// Skrip uji alur utama API. Pemakaian (dari folder utama):  npm run uji -- https://alamat-aplikasi.vercel.app
// Tanpa argumen, skrip menguji http://localhost:5000. Wajib mengisi ADMIN_EMAIL dan ADMIN_PASSWORD di backend/.env.
// PERHATIAN: skrip membuat data uji (email uji-*@uji.panenin.id) pada database yang dipakai server tersebut.
require('dotenv').config();

const BASE = (process.argv[2] || 'http://localhost:5000').replace(/\/$/, '') + '/api';
const PW = 'UjiPanenin123';
const ID = Math.random().toString(36).slice(2, 8);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

const hasil = [];
const s = {}; // state antar-skenario

async function kirim(metode, path, { token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let isi;
  if (form) isi = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; isi = JSON.stringify(body); }
  const res = await fetch(BASE + path, { method: metode, headers, body: isi });
  let data = null;
  try { data = await res.json(); } catch { /* bukan JSON */ }
  return { status: res.status, data };
}

const harus = (kondisi, pesan) => { if (!kondisi) throw new Error(pesan); };
const harusStatus = (r, status, label) => harus(r.status === status, `${label}: diharapkan ${status}, diterima ${r.status} (${r.data?.pesan || ''})`);

async function uji(nama, fn) {
  try { await fn(); hasil.push([nama, 'LULUS', '']); } catch (e) { hasil.push([nama, 'GAGAL', e.message]); }
}

(async () => {
  console.log(`Menguji ${BASE}\n`);

  await uji('Server dan database terhubung', async () => {
    const r = await kirim('GET', '/health?db=1');
    harusStatus(r, 200, 'health'); harus(r.data.database === 'terhubung', 'database tidak terhubung');
  });

  await uji('Login admin', async () => {
    harus(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD, 'ADMIN_EMAIL/ADMIN_PASSWORD belum diisi');
    const r = await kirim('POST', '/auth/login', { body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } });
    harusStatus(r, 200, 'login admin'); s.admin = r.data.token;
  });

  for (const [kunci, role] of [['f1', 'farmer'], ['f2', 'farmer'], ['b', 'buyer']]) {
    await uji(`Registrasi ${kunci === 'b' ? 'pembeli' : 'petani ' + kunci}`, async () => {
      const r = await kirim('POST', '/auth/registrasi', { body: { nama: `Uji ${kunci} ${ID}`, email: `uji-${kunci}-${ID}@uji.panenin.id`, password: PW, role, no_telepon: '081234567890', kota: 'Padang' } });
      harusStatus(r, 201, 'registrasi'); s[kunci] = r.data.token;
    });
  }

  await uji('Registrasi menolak email ganda (409)', async () => {
    harusStatus(await kirim('POST', '/auth/registrasi', { body: { nama: 'Uji Ganda', email: `uji-b-${ID}@uji.panenin.id`, password: PW } }), 409, 'email ganda');
  });
  await uji('Registrasi menolak kata sandi pendek (400)', async () => {
    harusStatus(await kirim('POST', '/auth/registrasi', { body: { nama: 'Uji Pendek', email: `uji-p-${ID}@uji.panenin.id`, password: '123' } }), 400, 'sandi pendek');
  });
  await uji('Registrasi tidak bisa memilih role admin (400)', async () => {
    harusStatus(await kirim('POST', '/auth/registrasi', { body: { nama: 'Uji Admin', email: `uji-a-${ID}@uji.panenin.id`, password: PW, role: 'admin' } }), 400, 'role admin');
  });
  await uji('Login salah ditolak (401)', async () => {
    harusStatus(await kirim('POST', '/auth/login', { body: { email: `uji-b-${ID}@uji.panenin.id`, password: 'salahsalah' } }), 401, 'login salah');
  });

  await uji('Tanpa token ditolak (401)', async () => harusStatus(await kirim('GET', '/keranjang'), 401, 'keranjang tanpa token'));
  await uji('Pembeli tidak boleh membuka endpoint admin (403)', async () => harusStatus(await kirim('GET', '/admin/statistik', { token: s.b }), 403, 'pembeli ke admin'));
  await uji('Petani tidak boleh memakai keranjang (403)', async () => harusStatus(await kirim('POST', '/keranjang', { token: s.f1, body: { produk_id: 1, jumlah: 1 } }), 403, 'petani ke keranjang'));

  await uji('Kategori tersedia', async () => {
    const r = await kirim('GET', '/kategori');
    harusStatus(r, 200, 'kategori'); harus(r.data.data.length > 0, 'kategori kosong (jalankan npm run db:setup)'); s.kat = r.data.data[0].id;
  });

  await uji('Petani belum terverifikasi tidak bisa menambah produk (403)', async () => {
    harusStatus(await kirim('POST', '/produk', { token: s.f1, body: { nama: 'X', kategori_id: s.kat, harga: 1000, stok: 1 } }), 403, 'produk sebelum verifikasi');
  });

  for (const k of ['f1', 'f2']) {
    await uji(`Verifikasi petani ${k}: ajukan lalu disetujui admin`, async () => {
      harusStatus(await kirim('PUT', '/petani/saya', { token: s[k], body: { nama_usaha: `Kebun Uji ${k} ${ID}`, alamat: 'Jl. Uji No. 1', kota: 'Padang', kontak: '081234567890' } }), 200, 'profil petani');
      harusStatus(await kirim('POST', '/petani/saya/verifikasi', { token: s[k] }), 200, 'ajukan');
      const me = await kirim('GET', '/petani/saya', { token: s[k] });
      s[k + 'Id'] = me.data.data.id;
      harusStatus(await kirim('PATCH', `/petani/admin/${s[k + 'Id']}/verifikasi`, { token: s.admin, body: { status: 'terverifikasi' } }), 200, 'verifikasi admin');
    });
  }

  await uji('Harga surplus yang tidak lebih murah ditolak (400)', async () => {
    harusStatus(await kirim('POST', '/produk', { token: s.f1, body: { nama: 'Salah', kategori_id: s.kat, harga: 1000, stok: 1, is_surplus: true, harga_surplus: 2000 } }), 400, 'surplus tidak valid');
  });
  await uji('Petani menambah produk A (stok 10) dan produk surplus B (stok 5)', async () => {
    const a = await kirim('POST', '/produk', { token: s.f1, body: { nama: `Tomat Uji ${ID}`, kategori_id: s.kat, harga: 10000, satuan: 'kg', stok: 10 } });
    harusStatus(a, 201, 'produk A'); s.pa = a.data.data.id;
    const b = await kirim('POST', '/produk', { token: s.f2, body: { nama: `Jeruk Uji ${ID}`, kategori_id: s.kat, harga: 20000, satuan: 'kg', stok: 5, is_surplus: true, harga_surplus: 15000 } });
    harusStatus(b, 201, 'produk B'); s.pb = b.data.data.id;
  });
  await uji('Pencarian dan filter surplus di marketplace berfungsi', async () => {
    const r = await kirim('GET', `/produk?cari=Uji ${ID}`);
    harusStatus(r, 200, 'cari'); harus(r.data.total === 2, `ditemukan ${r.data.total}, seharusnya 2`);
    const sp = await kirim('GET', `/produk?surplus=1&cari=Uji ${ID}`);
    harus(sp.data.total === 1, 'filter surplus salah');
  });

  await uji('Keranjang: jumlah melebihi stok ditolak (400)', async () => harusStatus(await kirim('POST', '/keranjang', { token: s.b, body: { produk_id: s.pa, jumlah: 100 } }), 400, 'lebihi stok'));
  await uji('Keranjang: total dihitung dari database (2x10.000 + 1x15.000 = 35.000)', async () => {
    harusStatus(await kirim('POST', '/keranjang', { token: s.b, body: { produk_id: s.pa, jumlah: 2 } }), 201, 'tambah A');
    const r = await kirim('POST', '/keranjang', { token: s.b, body: { produk_id: s.pb, jumlah: 1 } });
    harusStatus(r, 201, 'tambah B'); harus(r.data.total === 35000, `total ${r.data.total}`);
  });

  await uji('Checkout dua petani: 1 transaksi, 2 pesanan, stok berkurang', async () => {
    const r = await kirim('POST', '/pesanan/checkout', { token: s.b, body: { nama_penerima: 'Penerima Uji', no_telepon: '081234567890', alamat: 'Jl. Pembeli No. 2', metode: { [s.f1Id]: 'ambil_langsung', [s.f2Id]: 'antar_petani' } } });
    harusStatus(r, 201, 'checkout'); s.trx = r.data.transaksi_id;
    const d = await kirim('GET', `/pesanan/transaksi/${s.trx}`, { token: s.b });
    harus(d.data.pesanan.length === 2, 'pesanan per petani tidak 2');
    harus(d.data.data.total === 35000, 'total transaksi salah');
    s.psA = d.data.pesanan.find((p) => p.petani_id === s.f1Id).id;
    s.psB = d.data.pesanan.find((p) => p.petani_id === s.f2Id).id;
    const pa = await kirim('GET', `/produk/${s.pa}`);
    harus(pa.data.data.stok === 8, `stok A ${pa.data.data.stok}, seharusnya 8`);
  });
  await uji('Keranjang kosong setelah checkout', async () => harus((await kirim('GET', '/keranjang', { token: s.b })).data.items.length === 0, 'keranjang masih berisi'));

  await uji('Pembatalan transaksi mengembalikan stok', async () => {
    harusStatus(await kirim('POST', '/keranjang', { token: s.b, body: { produk_id: s.pa, jumlah: 1 } }), 201, 'tambah');
    const c = await kirim('POST', '/pesanan/checkout', { token: s.b, body: { nama_penerima: 'Penerima Uji', no_telepon: '081234567890', metode: { [s.f1Id]: 'ambil_langsung' } } });
    harusStatus(c, 201, 'checkout 2');
    harus((await kirim('GET', `/produk/${s.pa}`)).data.data.stok === 7, 'stok tidak berkurang menjadi 7');
    harusStatus(await kirim('POST', `/pesanan/transaksi/${c.data.transaksi_id}/batal`, { token: s.b }), 200, 'batal');
    harus((await kirim('GET', `/produk/${s.pa}`)).data.data.stok === 8, 'stok tidak kembali ke 8');
  });

  await uji('Bukti transfer: unggah, kirim, dan disetujui admin', async () => {
    const form = new FormData();
    form.append('file', new Blob([PNG], { type: 'image/png' }), 'bukti.png');
    const up = await kirim('POST', '/berkas', { token: s.b, form });
    harusStatus(up, 201, 'unggah'); s.bukti = up.data.id;
    harusStatus(await kirim('POST', `/pembayaran/transaksi/${s.trx}/bukti`, { token: s.b, body: { bukti_id: s.bukti, nama_pengirim: 'Penerima Uji' } }), 200, 'kirim bukti');
    const daftar = await kirim('GET', '/pembayaran?status=menunggu_verifikasi', { token: s.admin });
    const pb = daftar.data.data.find((x) => x.transaksi_id === s.trx);
    harus(pb, 'pembayaran tidak muncul di admin');
    harusStatus(await kirim('PATCH', `/pembayaran/${pb.id}/verifikasi`, { token: s.admin, body: { aksi: 'setujui' } }), 200, 'setujui');
  });
  await uji('Bukti transfer bersifat privat (401 tanpa token, 403 untuk pengguna lain)', async () => {
    harusStatus(await kirim('GET', `/berkas/${s.bukti}`), 401, 'tanpa token');
    harusStatus(await kirim('GET', `/berkas/${s.bukti}`, { token: s.f1 }), 403, 'pengguna lain');
  });

  await uji('Petani memproses pesanan; petani lain tidak boleh mengubahnya (403)', async () => {
    const masuk = await kirim('GET', '/pesanan/masuk', { token: s.f1 });
    harus(masuk.data.data.some((p) => p.id === s.psA), 'pesanan tidak muncul di petani');
    harusStatus(await kirim('PATCH', `/pesanan/${s.psA}/status`, { token: s.f2, body: { status: 'siap_diambil' } }), 403, 'petani lain');
    harusStatus(await kirim('PATCH', `/pesanan/${s.psA}/status`, { token: s.f1, body: { status: 'siap_diambil' } }), 200, 'siap diambil');
    harusStatus(await kirim('PATCH', `/pesanan/${s.psB}/status`, { token: s.f2, body: { status: 'dikirim' } }), 200, 'dikirim');
  });
  await uji('Pembeli menyelesaikan kedua pesanan', async () => {
    harusStatus(await kirim('PATCH', `/pesanan/${s.psA}/status`, { token: s.b, body: { status: 'selesai' } }), 200, 'selesai A');
    harusStatus(await kirim('PATCH', `/pesanan/${s.psB}/status`, { token: s.b, body: { status: 'selesai' } }), 200, 'selesai B');
  });
  await uji('Ulasan hanya sekali per produk per pesanan (409 jika ganda)', async () => {
    harusStatus(await kirim('POST', '/ulasan', { token: s.b, body: { pesanan_id: s.psA, produk_id: s.pa, rating: 5, komentar: 'Segar' } }), 201, 'ulasan');
    harusStatus(await kirim('POST', '/ulasan', { token: s.b, body: { pesanan_id: s.psA, produk_id: s.pa, rating: 4 } }), 409, 'ulasan ganda');
  });

  await uji('Panen Peduli: tawar, minta, setujui, selesai, tercatat di indikator dampak', async () => {
    const d = await kirim('POST', '/donasi', { token: s.f1, body: { nama_produk: `Donasi Uji ${ID}`, jumlah: 10, satuan: 'kg' } });
    harusStatus(d, 201, 'donasi');
    harusStatus(await kirim('POST', `/donasi/${d.data.id}/permintaan`, { token: s.b, body: { jumlah_diminta: 4, no_telepon: '081234567890', alasan: 'Uji' } }), 201, 'permintaan');
    const masuk = await kirim('GET', '/donasi/permintaan/masuk', { token: s.f1 });
    const req = masuk.data.data.find((x) => x.nama_produk === `Donasi Uji ${ID}`);
    harus(req, 'permintaan tidak muncul di petani');
    harusStatus(await kirim('PATCH', `/donasi/permintaan/${req.id}`, { token: s.f1, body: { status: 'disetujui' } }), 200, 'setujui');
    harusStatus(await kirim('PATCH', `/donasi/permintaan/${req.id}`, { token: s.f1, body: { status: 'selesai' } }), 200, 'selesai');
    const dm = await kirim('GET', '/dampak');
    harusStatus(dm, 200, 'dampak');
    harus(Number(dm.data.donasi.permintaan_selesai) >= 1, 'indikator dampak tidak mencatat donasi selesai');
    harus(dm.data.surplus_terjual.length >= 1, 'indikator dampak tidak mencatat penjualan surplus');
  });

  await uji('Pengaduan: pembeli mengirim, admin menanggapi', async () => {
    harusStatus(await kirim('POST', '/pengaduan', { token: s.b, body: { subjek: `Uji ${ID}`, isi: 'Pengaduan uji otomatis' } }), 201, 'kirim');
    const l = await kirim('GET', '/pengaduan?status=baru', { token: s.admin });
    const p = l.data.data.find((x) => x.subjek === `Uji ${ID}`);
    harus(p, 'pengaduan tidak muncul di admin');
    harusStatus(await kirim('PATCH', `/pengaduan/${p.id}`, { token: s.admin, body: { status: 'selesai', tanggapan: 'Terima kasih' } }), 200, 'tanggapi');
  });

  await uji('Statistik admin dihitung dari database', async () => {
    const r = await kirim('GET', '/admin/statistik', { token: s.admin });
    harusStatus(r, 200, 'statistik'); harus(Number(r.data.pesanan.selesai) >= 2, 'statistik pesanan selesai salah');
  });

  const lulus = hasil.filter((h) => h[1] === 'LULUS').length;
  console.log('No | Hasil | Skenario');
  hasil.forEach((h, i) => console.log(`${String(i + 1).padStart(2)} | ${h[1].padEnd(5)} | ${h[0]}${h[2] ? '\n         -> ' + h[2] : ''}`));
  console.log(`\nRingkasan: ${lulus} lulus dari ${hasil.length} skenario.`);
  process.exit(lulus === hasil.length ? 0 : 1);
})();
