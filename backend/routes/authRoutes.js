const router = require('express').Router();
const { registrasi, login, saya } = require('../controllers/authController');
const { autentikasi } = require('../middleware/auth');

router.post('/registrasi', registrasi);
router.post('/login', login);
router.get('/saya', autentikasi, saya);

module.exports = router;
