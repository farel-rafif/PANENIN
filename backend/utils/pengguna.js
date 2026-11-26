function dataAman(p) {
  return {
    id: p.id,
    nama: p.nama,
    email: p.email,
    role: p.role,
    no_telepon: p.no_telepon,
    alamat: p.alamat,
    kota: p.kota,
    nama_bisnis: p.nama_bisnis,
    jenis_bisnis: p.jenis_bisnis
  };
}

module.exports = { dataAman };
