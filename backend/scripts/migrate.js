// Membuat semua tabel. Jalankan: npm run db:migrate
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function jalankan() {
  const sql = fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('Skema database siap (semua tabel PANENIN sudah dibuat).');
  await pool.end();
}

jalankan().catch((e) => { console.error('Gagal membuat skema:', e.message); process.exit(1); });
