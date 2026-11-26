const router = require('express').Router();
const c = require('../controllers/pengaduanController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.use(autentikasi);
router.post('/', otorisasi('buyer', 'farmer'), c.buat);
router.get('/saya', otorisasi('buyer', 'farmer'), c.saya);
router.get('/', otorisasi('admin'), c.adminDaftar);
router.patch('/:id', otorisasi('admin'), c.adminTanggapi);

module.exports = router;
