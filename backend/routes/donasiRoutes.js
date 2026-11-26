const router = require('express').Router();
const c = require('../controllers/donasiController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.get('/', c.daftarPublik);
router.get('/saya/daftar', autentikasi, otorisasi('farmer'), c.daftarSaya);
router.get('/permintaan/masuk', autentikasi, otorisasi('farmer'), c.permintaanMasuk);
router.get('/permintaan/saya', autentikasi, otorisasi('buyer'), c.permintaanSaya);
router.patch('/permintaan/:id', autentikasi, otorisasi('farmer'), c.ubahPermintaan);
router.get('/admin/daftar', autentikasi, otorisasi('admin'), c.adminDaftar);
router.post('/', autentikasi, otorisasi('farmer'), c.tambah);
router.patch('/:id/tutup', autentikasi, otorisasi('farmer', 'admin'), c.tutup);
router.post('/:id/permintaan', autentikasi, otorisasi('buyer'), c.ajukan);

module.exports = router;
