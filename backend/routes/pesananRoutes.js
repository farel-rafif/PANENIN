const router = require('express').Router();
const c = require('../controllers/pesananController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.use(autentikasi);

router.post('/checkout', otorisasi('buyer'), c.checkout);
router.get('/', otorisasi('buyer'), c.daftarSaya);
router.get('/masuk', otorisasi('farmer'), c.masuk);
router.get('/ringkasan-penjualan', otorisasi('farmer'), c.ringkasanPenjualan);
router.get('/transaksi/:id', otorisasi('buyer', 'admin'), c.detailTransaksi);
router.post('/transaksi/:id/batal', otorisasi('buyer'), c.batalkan);
router.patch('/:id/status', otorisasi('buyer', 'farmer'), c.ubahStatus);

module.exports = router;
