const router = require('express').Router();
const c = require('../controllers/penggunaController');
const { autentikasi } = require('../middleware/auth');

router.put('/profil', autentikasi, c.ubahProfil);
router.put('/password', autentikasi, c.ubahPassword);

module.exports = router;
