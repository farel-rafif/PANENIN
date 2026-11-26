export const rupiah = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');

export const angka = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });

export function tanggal(d, denganJam = false) {
  if (!d) return '-';
  const opsi = { day: 'numeric', month: 'short', year: 'numeric' };
  if (denganJam) { opsi.hour = '2-digit'; opsi.minute = '2-digit'; }
  return new Date(d).toLocaleString('id-ID', opsi);
}

const LABEL = {
  // pembayaran
  menunggu_pembayaran: ['Menunggu pembayaran', 'kuning'],
  menunggu_verifikasi: ['Menunggu verifikasi', 'biru'],
  terverifikasi: ['Terverifikasi', 'hijau'],
  ditolak: ['Ditolak', 'merah'],
  dibatalkan: ['Dibatalkan', 'merah'],
  // pesanan & pengiriman
  diproses: ['Diproses petani', 'biru'],
  dikirim: ['Sedang dikirim', 'biru'],
  siap_diambil: ['Siap diambil', 'biru'],
  selesai: ['Selesai', 'hijau'],
  menunggu: ['Menunggu', 'kuning'],
  // petani
  belum: ['Belum diajukan', ''],
  // produk
  aktif: ['Aktif', 'hijau'],
  nonaktif: ['Disembunyikan', ''],
  diblokir: ['Diblokir', 'merah'],
  // donasi & permintaan
  tersedia: ['Tersedia', 'hijau'],
  habis: ['Habis', ''],
  ditutup: ['Ditutup', ''],
  disetujui: ['Disetujui', 'hijau'],
  // pengaduan
  baru: ['Baru', 'kuning']
};

export const label = (s) => (LABEL[s] ? LABEL[s][0] : s);
export const warna = (s) => (LABEL[s] ? LABEL[s][1] : '');

export const METODE = { antar_petani: 'Diantar petani', ambil_langsung: 'Ambil langsung di petani' };
