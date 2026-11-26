const router = require('express').Router();
const c = require('../controllers/keranjangController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.use(autentikasi, otorisasi('buyer'));
router.get('/', c.lihat);
router.post('/', c.tambah);
router.delete('/', c.kosongkan);
router.put('/:produkId', c.ubah);
router.delete('/:produkId', c.hapusItem);

module.exports = router;
