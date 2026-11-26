const jwt = require('jsonwebtoken');

function buatToken(pengguna) {
  return jwt.sign(
    { id: pengguna.id, role: pengguna.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { buatToken };
