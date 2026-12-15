// =====================================================================
//  DATA PROFIL TIM — ubah file ini untuk mengisi halaman "Profil Tim" (/tim)
//
//  Cara mengisi:
//  - github    : username GitHub, tanpa tanda @ (contoh: 'farelrafif'). Kosongkan jika belum ada.
//  - peran     : peran dalam tim (contoh: 'Backend', 'Frontend', 'Basis Data', 'Dokumentasi').
//  - kontribusi: daftar pekerjaan nyata anggota. Satu kalimat per baris di dalam tanda [ ].
//                Contoh: kontribusi: ['Merancang ERD', 'Membuat halaman keranjang']
//  - foto      : letakkan file foto di folder frontend/public/tim/ lalu tulis '/tim/nama-file.jpg'.
//                Jika kosong, aplikasi menampilkan avatar inisial.
//
//  Isilah dengan jujur sesuai pekerjaan yang benar-benar dikerjakan.
// =====================================================================

export const proyek = {
  nama: 'PANENIN',
  tagline: 'Panen Lebih Mudah, Hasil Lebih Berharga.',
  mataKuliah: 'Pengembangan Web (DGT1.62.7009)',
  dosen: 'Randi Proska Sandra, S.Pd, M.Sc',
  prodi: 'Bisnis Digital',
  fakultas: 'Fakultas Ekonomi dan Bisnis',
  kampus: 'Universitas Negeri Padang',
  kelompok: 'Kelompok 6',
  kelas: 'Rabu (202613670046)',
  tahun: 2026
};

export const anggota = [
  {
    nama: 'Salma Aida Putri', nim: '23367050', github: 'salmaaidaputri', peran: 'Project Manager', foto: '', kontribusi: ['Menyusun rencana kerja, pembagian tugas, dan jadwal sesuai tenggat pengumpulan',
      'Mengoordinasikan anggota tim dan memantau kemajuan tiap fase pengerjaan',
      'Mendaftarkan topik proyek pada formulir pendataan dan menjadi penghubung dengan dosen',
      'Menyusun model bisnis dan indikator dampak sosial bersama tim']},
  {
    nama: 'Farel Muhammad Rafif', nim: '24367093', github: 'farel-rafif', peran: 'Full-stack Developer', foto: '', kontribusi: ['Mengembangkan backend(REST API Express, autentikasi JWT, otorisasi per peran) dan basis data PostgreSQL',
      'Mengembangkan frontend Vue 3: halaman pembeli, petani, admin, serta Profil Tim dan Dampak Sosial',
      'Melakukan deployment ke Vercel dan Neon serta memperbaiki konfigurasi routing, build, dan dependensi',
      'Menjalankan skrip uji otomatis API (32 skenario) dan memperbaiki temuan'] },
  {
    nama: 'Rafa Shabira Syaida', nim: '23367042', github: 'Rafashbr', peran: 'Project Administrator', foto: '', kontribusi: ['Mencatat notulen rapat, keputusan, dan daftar tugas tindak lanjut tim',
      'Memastikan kelengkapan berkas kumpul sesuai panduan (kode ZIP, laporan, presentasi) dan penamaannya',
      'Mengelola data tim (NIM, username GitHub, pembagian tugas) pada README dan halaman Profil Tim',
      'Memeriksa kepatuhan proyek terhadap ketentuan panduan sebelum pengumpulan'] },
  {
    nama: 'Salsabila Ezvi Azahra', nim: '23367051', github: 'Salsabila Ezvi Azahra', peran: 'Project Administrator', foto: '', kontribusi: ['Menyusun dan merapikan README, dokumentasi API, basis data, dan panduan penggunaan',
      'Menyusun laporan akhir dan slide presentasi beserta daftar referensi (APA 7)',
      'Mengumpulkan tangkapan layar dan diagram (ERD dan alur proses) untuk dokumentasi',
      'Mendata penggunaan AI dan lisensi aset pihak ketiga untuk pernyataan transparansi'
    ] },
  {
    nama: 'M. Sirhan Dilsapid', nim: '24367017', github: 'sirhan0810', peran: 'Quality Assurance (QA) Tester', foto: '', kontribusi: ['Menyusun skenario dan daftar periksa pengujian untuk setiap peran (pembeli, petani, admin)',
      'Menguji alur utama secara manual: registrasi, verifikasi, pemesanan, pembayaran, pengiriman, dan donasi',
      'Menguji tampilan responsif di desktop dan ponsel serta keamanan akses antar-peran',
      'Mencatat bug beserta langkah reproduksi dan memverifikasi perbaikannya'] },
];
