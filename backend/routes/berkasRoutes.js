const router = require('express').Router();
const c = require('../controllers/berkasController');
const upload = require('../middleware/upload');
const { autentikasi, autentikasiOpsional } = require('../middleware/auth');

router.post('/', autentikasi, upload.single('file'), c.unggah);
router.get('/:id', autentikasiOpsional, c.tampilkan);

module.exports = router;
