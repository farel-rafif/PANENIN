const AppError = require('./AppError');

function wajib(body, daftar) {
  for (const [kunci, label] of Object.entries(daftar)) {
    const v = body[kunci];
    if (v === undefined || v === null || String(v).trim() === '') {
      throw new AppError(`${label} wajib diisi.`);
    }
  }
}

function angka(nilai, label, { min = 0, max = Infinity, bulat = false } = {}) {
  const n = Number(nilai);
  if (nilai === '' || nilai === null || nilai === undefined || !Number.isFinite(n)) {
    throw new AppError(`${label} harus berupa angka.`);
  }
  if (n < min) throw new AppError(`${label} minimal ${min}.`);
  if (n > max) throw new AppError(`${label} maksimal ${max}.`);
  if (bulat && !Number.isInteger(n)) throw new AppError(`${label} harus bilangan bulat.`);
  return n;
}

function pilihan(nilai, daftar, label) {
  if (!daftar.includes(nilai)) throw new AppError(`${label} tidak valid.`);
  return nilai;
}

const teks = (v) => (v === undefined || v === null ? null : String(v).trim() || null);

module.exports = { wajib, angka, pilihan, teks };
