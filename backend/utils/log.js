const pool = require('../config/db');

// Mencatat aktivitas penting (untuk pengawasan admin). Kegagalan log tidak boleh menggagalkan proses utama.
async function catat(penggunaId, aksi, detail = null, klien = pool) {
  try {
    await klien.query('INSERT INTO log_aktivitas (pengguna_id, aksi, detail) VALUES ($1, $2, $3)', [penggunaId, aksi, detail]);
  } catch (e) {
    console.error('Gagal mencatat log:', e.message);
  }
}

module.exports = { catat };
