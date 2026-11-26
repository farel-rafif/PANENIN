const router = require('express').Router();
const c = require('../controllers/ulasanController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.post('/', autentikasi, otorisasi('buyer'), c.tambah);
router.get('/produk/:id', c.daftarProduk);

module.exports = router;
