const { Pool, types } = require('pg');

// NUMERIC dan COUNT dari PostgreSQL dikembalikan sebagai angka, bukan teks
types.setTypeParser(1700, (v) => parseFloat(v));
types.setTypeParser(20, (v) => parseInt(v, 10));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5
});

module.exports = pool;
