const pool = require('../config/db');

// Menjalankan beberapa query dalam satu transaksi database
async function dalamTransaksi(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hasil = await fn(client);
    await client.query('COMMIT');
    return hasil;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { dalamTransaksi };
