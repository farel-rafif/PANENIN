const router = require('express').Router();
const c = require('../controllers/kategoriController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.get('/', c.daftar);
router.post('/', autentikasi, otorisasi('admin'), c.tambah);
router.put('/:id', autentikasi, otorisasi('admin'), c.ubah);
router.delete('/:id', autentikasi, otorisasi('admin'), c.hapus);

module.exports = router;
