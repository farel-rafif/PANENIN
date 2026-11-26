const pool = require('../config/db');

// Mengambil profil petani milik pengguna; dibuat otomatis jika belum ada
async function ambilPetaniSaya(penggunaId) {
  let r = await pool.query('SELECT * FROM petani WHERE pengguna_id = $1', [penggunaId]);
  if (!r.rowCount) {
    const p = await pool.query('SELECT nama FROM pengguna WHERE id = $1', [penggunaId]);
    r = await pool.query('INSERT INTO petani (pengguna_id, nama_usaha) VALUES ($1, $2) RETURNING *', [penggunaId, p.rows[0].nama]);
  }
  return r.rows[0];
}

module.exports = { ambilPetaniSaya };
