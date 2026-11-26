<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../stores/auth';

const auth = useAuth();
const router = useRouter();
const route = useRoute();
const buka = ref(false);
watch(() => route.path, () => { buka.value = false; });

const MENU = {
  farmer: [
    ['/toko', '🏠', 'Beranda'],
    ['/toko/profil', '👤', 'Profil & Verifikasi'],
    ['/toko/produk', '🥬', 'Produk Saya'],
    ['/toko/pesanan', '📦', 'Pesanan Masuk'],
    ['/toko/penjualan', '💰', 'Riwayat Penjualan'],
    ['/toko/surplus', '🏷️', 'Panen Surplus'],
    ['/toko/donasi', '💚', 'Panen Peduli'],
    ['/toko/akun', '⚙️', 'Akun Saya'],
    ['/toko/pengaduan', '✉️', 'Pengaduan']
  ],
  admin: [
    ['/admin', '🏠', 'Dashboard'],
    ['/admin/petani', '✅', 'Verifikasi Petani'],
    ['/admin/pembayaran', '💳', 'Transaksi & Pembayaran'],
    ['/admin/pengiriman', '🚚', 'Pengiriman'],
    ['/admin/produk', '🥬', 'Moderasi Produk'],
    ['/admin/kategori', '🏷️', 'Kategori'],
    ['/admin/pengguna', '👥', 'Pengguna'],
    ['/admin/donasi', '💚', 'Donasi'],
    ['/admin/pengaduan', '✉️', 'Pengaduan'],
    ['/admin/laporan', '📊', 'Laporan']
  ]
};
const menu = computed(() => MENU[auth.role] || []);
const judul = computed(() => menu.value.find((m) => m[0] === route.path)?.[2] || 'PANENIN');
function keluar() { auth.keluar(); router.push('/'); }
</script>

<template>
  <div class="dash">
    <header class="atas">
      <button class="hamburger" aria-label="Buka menu" :aria-expanded="buka" @click="buka = !buka">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
      <strong>{{ judul }}</strong>
    </header>
    <div v-if="buka" class="tirai" @click="buka = false"></div>

    <aside class="samping" :class="{ buka }">
      <RouterLink to="/" class="logo">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="11" fill="#F7F5E9"/><path d="M17 27V15M17 15c0-5 3-8 8-8 0 5-3 8-8 8ZM17 19c0-4-2.500-6.500-7-6.500 0 4 2.500 6.500 7 6.500Z" fill="none" stroke="#277A4B" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>
        PANENIN
      </RouterLink>
      <div class="akun">
        <div class="avatar">{{ auth.pengguna?.nama?.[0]?.toUpperCase() }}</div>
        <div><strong>{{ auth.pengguna?.nama }}</strong><small>{{ auth.role === 'admin' ? 'Administrator' : 'Petani' }}</small></div>
      </div>
      <nav class="menu">
        <RouterLink v-for="[ke, ikon, nama] in menu" :key="ke" :to="ke" exact-active-class="aktif"><span>{{ ikon }}</span>{{ nama }}</RouterLink>
      </nav>
      <button class="keluar" @click="keluar">🚪 Keluar</button>
    </aside>

    <main class="isi"><RouterView :key="$route.path" /></main>
  </div>
</template>

<style scoped>
.dash { display: grid; grid-template-columns: 276px 1fr; min-height: 100vh; background: #f4f7f3; }
.atas, .tirai { display: none; }
.samping { background: var(--daun); color: #fff; padding: 22px 16px; position: sticky; top: 0; height: 100vh; overflow-y: auto; display: flex; flex-direction: column; gap: 18px; }
.logo { display: flex; align-items: center; gap: 10px; font: 800 1.3rem var(--font-display); color: #fff; text-decoration: none; padding: 0 6px; }
.logo:hover { text-decoration: none; }
.akun { display: flex; align-items: center; gap: 12px; background: rgba(255, 255, 255, .08); border-radius: 16px; padding: 12px; }
.akun strong { display: block; line-height: 1.2; }
.akun small { color: #b9d8c4; }
.avatar { width: 42px; height: 42px; border-radius: 14px; background: var(--mangga); color: var(--tinta); display: grid; place-items: center; font: 800 1.2rem var(--font-display); flex: none; }
.menu { display: flex; flex-direction: column; gap: 3px; flex: 1; }
.menu a { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 14px; color: #dcebe0; font-weight: 600; text-decoration: none; transition: background .15s; }
.menu a span { width: 26px; text-align: center; }
.menu a:hover { background: rgba(255, 255, 255, .1); }
.menu a.aktif { background: #fff; color: var(--daun); box-shadow: 4px 0 0 var(--mangga) inset; }
.keluar { background: transparent; border: 2px solid rgba(255, 255, 255, .25); color: #fff; border-radius: 999px; padding: 10px; font: 700 .95rem var(--font); cursor: pointer; }
.keluar:hover { background: rgba(255, 255, 255, .1); }
.isi { padding: 32px; min-width: 0; }

@media (max-width: 900px) {
  .dash { grid-template-columns: 1fr; }
  .atas { display: flex; align-items: center; gap: 12px; position: sticky; top: 0; z-index: 20; background: var(--daun); color: #fff; padding: 10px 14px; font-family: var(--font-display); font-size: 1.1rem; }
  .hamburger { background: rgba(255, 255, 255, .12); border: none; color: #fff; width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; cursor: pointer; }
  .tirai { display: block; position: fixed; inset: 0; background: rgba(10, 30, 18, .55); z-index: 40; }
  .samping { position: fixed; z-index: 50; left: 0; top: 0; bottom: 0; width: 290px; max-width: 86vw; transform: translateX(-102%); transition: transform .25s ease; }
  .samping.buka { transform: none; }
  .isi { padding: 20px 16px 48px; }
}
</style>
