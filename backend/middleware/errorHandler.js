function notFound(req, res) {
  res.status(404).json({ pesan: 'Alamat API tidak ditemukan.' });
}

function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let pesan = err.message;

  if (err.code === 'LIMIT_FILE_SIZE') { status = 400; pesan = 'Ukuran file terlalu besar (maksimal 2 MB).'; }
  else if (err.type === 'entity.parse.failed') { status = 400; pesan = 'Format data yang dikirim tidak valid.'; }
  else if (err.code === '23505') { status = 409; pesan = 'Data tersebut sudah ada.'; }
  else if (err.code === '22P02') { status = 400; pesan = 'Data yang dikirim tidak valid.'; }
  else if (status === 500) {
    console.error(err);
    pesan = 'Terjadi kesalahan pada server. Silakan coba lagi.';
  }

  res.status(status).json({ pesan });
}

module.exports = { notFound, errorHandler };
