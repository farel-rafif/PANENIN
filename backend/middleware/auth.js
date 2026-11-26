const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function bacaToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

// Memastikan pengguna sudah login (token valid)
function autentikasi(req, res, next) {
  const token = bacaToken(req);
  if (!token) return next(new AppError('Silakan masuk terlebih dahulu.', 401));
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: data.id, role: data.role };
    next();
  } catch {
    next(new AppError('Sesi Anda sudah berakhir. Silakan masuk lagi.', 401));
  }
}

// Seperti autentikasi, tetapi tidak menolak jika belum login
function autentikasiOpsional(req, res, next) {
  const token = bacaToken(req);
  if (token) {
    try {
      const data = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: data.id, role: data.role };
    } catch { /* abaikan */ }
  }
  next();
}

// Membatasi akses berdasarkan role: otorisasi('farmer', 'admin')
function otorisasi(...roleDiizinkan) {
  return (req, res, next) => {
    if (!req.user || !roleDiizinkan.includes(req.user.role)) {
      return next(new AppError('Anda tidak memiliki akses ke halaman ini.', 403));
    }
    next();
  };
}

module.exports = { autentikasi, autentikasiOpsional, otorisasi };
