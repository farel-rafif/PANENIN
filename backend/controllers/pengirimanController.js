const pool = require('../config/db');
const h = require('../utils/asyncHandler');
const { SQL_PESANAN } = require('../services/pesananService');

// Admin: pengawasan pengiriman dan pengambilan seluruh pesanan
const adminDaftar = h(async (req, res) => {
  const nilai = [];
  let where = '';
  if (req.query.status) { nilai.push(req.query.status); where = 'WHERE g.status = $1'; }
  const r = await pool.query(`${SQL_PESANAN} ${where} ORDER BY ps.id DESC LIMIT 200`, nilai);
  res.json({ data: r.rows });
});

module.exports = { adminDaftar };
