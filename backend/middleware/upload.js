const multer = require('multer');
const AppError = require('../utils/AppError');

const JENIS_DIIZINKAN = ['image/jpeg', 'image/png', 'image/webp'];

// File disimpan di memori lalu ke database (cocok untuk Vercel yang tidak punya disk tulis)
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!JENIS_DIIZINKAN.includes(file.mimetype)) {
      return cb(new AppError('File harus berupa gambar JPG, PNG, atau WEBP.'));
    }
    cb(null, true);
  }
});
