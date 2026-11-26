const router = require('express').Router();
const c = require('../controllers/pengirimanController');
const { autentikasi, otorisasi } = require('../middleware/auth');

router.get('/', autentikasi, otorisasi('admin'), c.adminDaftar);

module.exports = router;
