const router = require('express').Router();

const pool = require('../config/db');
const h = require('../utils/asyncHandler');

// /api/health?db=1 juga memeriksa koneksi ke database
router.get('/health', h(async (req, res) => {
  const hasil = { status: 'ok', app: 'PANENIN API', time: new Date().toISOString() };
  if (req.query.db === '1') {
    await pool.query('SELECT 1');
    hasil.database = 'terhubung';
  }
  res.json(hasil);
}));
router.get('/dampak', require('../controllers/dampakController').ringkas);

router.use('/auth', require('./authRoutes'));
router.use('/pengguna', require('./penggunaRoutes'));
router.use('/petani', require('./petaniRoutes'));
router.use('/kategori', require('./kategoriRoutes'));
router.use('/produk', require('./produkRoutes'));
router.use('/keranjang', require('./keranjangRoutes'));
router.use('/pesanan', require('./pesananRoutes'));
router.use('/pembayaran', require('./pembayaranRoutes'));
router.use('/pengiriman', require('./pengirimanRoutes'));
router.use('/donasi', require('./donasiRoutes'));
router.use('/ulasan', require('./ulasanRoutes'));
router.use('/pengaduan', require('./pengaduanRoutes'));
router.use('/berkas', require('./berkasRoutes'));
router.use('/admin', require('./adminRoutes'));

module.exports = router;
