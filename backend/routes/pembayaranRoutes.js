const router = require('express').Router();
const c = require('../controllers/pembayaranController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.use(autentikasi);
router.get('/rekening', c.rekening);
router.post('/transaksi/:id/bukti', otorisasi('buyer'), c.unggahBukti);
router.get('/', otorisasi('admin'), c.adminDaftar);
router.patch('/:id/verifikasi', otorisasi('admin'), c.adminVerifikasi);

module.exports = router;
