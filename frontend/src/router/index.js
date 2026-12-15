import { createRouter, createWebHistory } from 'vue-router';
import { useAuth } from '../stores/auth';
import PublikLayout from '../layouts/PublikLayout.vue';
import DashboardLayout from '../layouts/DashboardLayout.vue';

const p = (nama) => () => import(`../pages/${nama}.vue`);

const routes = [
  {
    path: '/',
    component: PublikLayout,
    children: [
      { path: '', component: p('BerandaPage') },
      { path: 'marketplace', component: p('MarketplacePage') },
      { path: 'surplus', component: p('MarketplacePage'), props: { surplus: true } },
      { path: 'produk/:id', component: p('ProdukDetailPage') },
      { path: 'petani/:id', component: p('PetaniProfilPage') },
      { path: 'peduli', component: p('PeduliPage') },
      { path: 'tim', component: p('TimPage') },
      { path: 'dampak', component: p('DampakPage') },
      { path: 'login', component: p('LoginPage'), meta: { tamu: true } },
      { path: 'daftar', component: p('RegistrasiPage'), meta: { tamu: true } },
      // Pembeli
      { path: 'akun', component: p('DashboardPembeliPage'), meta: { auth: true, role: ['buyer'] } },
      { path: 'keranjang', component: p('KeranjangPage'), meta: { auth: true, role: ['buyer'] } },
      { path: 'checkout', component: p('CheckoutPage'), meta: { auth: true, role: ['buyer'] } },
      { path: 'pesanan', component: p('RiwayatPesananPage'), meta: { auth: true, role: ['buyer'] } },
      { path: 'pesanan/:id', component: p('TransaksiDetailPage'), meta: { auth: true, role: ['buyer'] } },
      { path: 'profil', component: p('ProfilPage'), meta: { auth: true, role: ['buyer'] } },
      { path: 'pengaduan', component: p('PengaduanPage'), meta: { auth: true, role: ['buyer'] } }
    ]
  },
  {
    path: '/toko',
    component: DashboardLayout,
    meta: { auth: true, role: ['farmer'] },
    children: [
      { path: '', component: p('DashboardPetaniPage') },
      { path: 'profil', component: p('ProfilPetaniPage') },
      { path: 'produk', component: p('ProdukPetaniPage') },
      { path: 'surplus', component: p('ProdukPetaniPage'), props: { surplus: true } },
      { path: 'produk/baru', component: p('ProdukFormPage') },
      { path: 'produk/:id/ubah', component: p('ProdukFormPage') },
      { path: 'pesanan', component: p('PesananMasukPage') },
      { path: 'penjualan', component: p('PenjualanPage') },
      { path: 'donasi', component: p('DonasiPetaniPage') },
      { path: 'akun', component: p('ProfilPage') },
      { path: 'pengaduan', component: p('PengaduanPage') }
    ]
  },
  {
    path: '/admin',
    component: DashboardLayout,
    meta: { auth: true, role: ['admin'] },
    children: [
      { path: '', component: p('AdminDashboardPage') },
      { path: 'petani', component: p('AdminPetaniPage') },
      { path: 'pembayaran', component: p('AdminPembayaranPage') },
      { path: 'pengiriman', component: p('AdminPengirimanPage') },
      { path: 'produk', component: p('AdminProdukPage') },
      { path: 'kategori', component: p('AdminKategoriPage') },
      { path: 'pengguna', component: p('AdminPenggunaPage') },
      { path: 'donasi', component: p('AdminDonasiPage') },
      { path: 'pengaduan', component: p('AdminPengaduanPage') },
      { path: 'laporan', component: p('AdminLaporanPage') }
    ]
  },
  { path: '/:rest(.*)*', component: PublikLayout, children: [{ path: '', component: p('NotFoundPage') }] }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
});

router.beforeEach((to) => {
  const auth = useAuth();
  if (to.matched.some((r) => r.meta.auth) && !auth.masuk) {
    return { path: '/login', query: { kembali: to.fullPath } };
  }
  const roles = [...to.matched].reverse().map((r) => r.meta.role).find(Boolean);
  if (roles && !roles.includes(auth.role)) return auth.beranda;
  if (to.matched.some((r) => r.meta.tamu) && auth.masuk) return auth.beranda;
});

export default router;
