const router = require('express').Router();
const c = require('../controllers/petaniController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.get('/saya', autentikasi, otorisasi('farmer'), c.profilSaya);
router.put('/saya', autentikasi, otorisasi('farmer'), c.perbaruiSaya);
router.post('/saya/verifikasi', autentikasi, otorisasi('farmer'), c.ajukanVerifikasi);
router.get('/admin/daftar', autentikasi, otorisasi('admin'), c.adminDaftar);
router.patch('/admin/:id/verifikasi', autentikasi, otorisasi('admin'), c.adminVerifikasi);
router.get('/:id', c.publik);

module.exports = router;
