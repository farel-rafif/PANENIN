const router = require('express').Router();
const c = require('../controllers/adminController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.use(autentikasi, otorisasi('admin'));
router.get('/statistik', c.statistik);
router.get('/laporan', c.laporan);
router.get('/pengguna', c.daftarPengguna);
router.patch('/pengguna/:id/aktif', c.ubahAktif);

module.exports = router;
