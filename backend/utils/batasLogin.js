const AppError = require('./AppError');

// Pembatas percobaan login gagal (di memori; pada serverless berlaku per instance sehingga sifatnya pelapis tambahan)
const JENDELA_MS = 15 * 60 * 1000;
const MAKS_GAGAL = 8;
const catatan = new Map();

const kunci = (req, email) => `${req.ip}|${String(email || '').toLowerCase()}`;

function periksa(req, email) {
  const d = catatan.get(kunci(req, email));
  if (d && d.reset > Date.now() && d.n >= MAKS_GAGAL) {
    throw new AppError('Terlalu banyak percobaan masuk yang gagal. Coba lagi dalam 15 menit.', 429);
  }
}

function catatGagal(req, email) {
  const k = kunci(req, email);
  const sekarang = Date.now();
  const d = catatan.get(k);
  if (!d || d.reset < sekarang) catatan.set(k, { n: 1, reset: sekarang + JENDELA_MS });
  else d.n += 1;
  if (catatan.size > 5000) for (const [kk, v] of catatan) if (v.reset < sekarang) catatan.delete(kk);
}

function reset(req, email) { catatan.delete(kunci(req, email)); }

module.exports = { periksa, catatGagal, reset };
