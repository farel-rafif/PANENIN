const router = require('express').Router();
const c = require('../controllers/produkController');
const { autentikasi, otorisasi } = require('../middleware/auth');

const petani = [autentikasi, otorisasi('farmer')];
const admin = [autentikasi, otorisasi('admin')];

router.get('/', c.daftarPublik);
router.get('/saya/daftar', ...petani, c.daftarSaya);
router.get('/admin/daftar', ...admin, c.daftarAdmin);
router.patch('/admin/:id/status', ...admin, c.statusAdmin);
router.post('/', ...petani, c.tambah);
router.put('/:id', ...petani, c.ubah);
router.patch('/:id/stok', ...petani, c.ubahStok);
router.patch('/:id/status', ...petani, c.ubahStatus);
router.get('/:id', c.detail);

module.exports = router;
