const router = require('express').Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'PANENIN API', time: new Date().toISOString() });
});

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
