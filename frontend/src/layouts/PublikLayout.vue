<script setup>
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth';
import { useKeranjang } from '../stores/keranjang';

const auth = useAuth();
const keranjang = useKeranjang();
const router = useRouter();

function keluar() {
  auth.keluar();
  keranjang.reset();
  router.push('/');
}
</script>

<template>
  <header class="header">
    <div class="wadah bar">
      <RouterLink to="/" class="logo" aria-label="PANENIN beranda">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="11" fill="#277A4B"/><path d="M17 27V15M17 15c0-5 3-8 8-8 0 5-3 8-8 8ZM17 19c0-4-2.5-6.500-7-6.500 0 4 2.500 6.500 7 6.500Z" fill="none" stroke="#F7F5E9" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>PANENIN</span>
      </RouterLink>

      <nav class="nav" aria-label="Menu utama">
        <RouterLink to="/marketplace">Pasar Tani</RouterLink>
        <RouterLink to="/surplus">Panen Surplus</RouterLink>
        <RouterLink to="/peduli">Panen Peduli</RouterLink>
        <RouterLink to="/tim">Profil Tim</RouterLink>
      </nav>

      <div class="kanan">
        <RouterLink v-if="auth.role === 'buyer'" to="/keranjang" class="ikon-btn" aria-label="Keranjang">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6h15l-1.500 9H8L6 3H3"/><circle cx="9" cy="20" r="1.500"/><circle cx="18" cy="20" r="1.500"/></svg>
          <span v-if="keranjang.jumlah" class="titik">{{ keranjang.jumlah }}</span>
        </RouterLink>
        <template v-if="auth.masuk">
          <RouterLink :to="auth.beranda" class="btn btn-sm btn-outline gede">{{ auth.role === 'buyer' ? 'Akun Saya' : 'Dasbor' }}</RouterLink>
          <a href="#" class="keluar gede" @click.prevent="keluar">Keluar</a>
        </template>
        <template v-else>
          <RouterLink to="/login" class="masuk">Masuk</RouterLink>
          <RouterLink to="/daftar" class="btn btn-sm">Daftar</RouterLink>
        </template>
      </div>
    </div>
  </header>

  <RouterView :key="$route.path" />

  <footer class="footer">
    <div class="wadah foot">
      <div>
        <strong class="foot-logo">PANENIN</strong>
        <p>Panen Lebih Mudah, Hasil Lebih Berharga.<br />Petani menjual langsung, pembeli mendapat hasil panen yang segar.</p>
      </div>
      <div class="foot-link">
        <RouterLink to="/marketplace">Pasar Tani</RouterLink>
        <RouterLink to="/surplus">Panen Surplus</RouterLink>
        <RouterLink to="/peduli">Panen Peduli</RouterLink>
        <RouterLink to="/dampak">Dampak Sosial</RouterLink>
        <RouterLink to="/tim">Profil Tim</RouterLink>
        <RouterLink to="/daftar">Jual hasil panen</RouterLink>
      </div>
    </div>
  </footer>

  <nav class="tabbar" aria-label="Menu cepat">
    <RouterLink to="/" exact-active-class="on">
      <svg viewBox="0 0 24 24"><path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10"/></svg>Beranda</RouterLink>
    <RouterLink to="/marketplace" active-class="on">
      <svg viewBox="0 0 24 24"><path d="M4 9h16l-1-5H5L4 9Zm1 0v11h14V9M9 20v-6h6v6"/></svg>Pasar</RouterLink>
    <RouterLink to="/surplus" active-class="on">
      <svg viewBox="0 0 24 24"><path d="M3 12 12 3h8v8l-9 9-8-8Zm13-4h.01"/></svg>Surplus</RouterLink>
    <RouterLink to="/peduli" active-class="on">
      <svg viewBox="0 0 24 24"><path d="M12 20s-8-4.500-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 9c0 6.500-8 11-8 11Z"/></svg>Peduli</RouterLink>
    <RouterLink :to="auth.masuk ? auth.beranda : '/login'" active-class="on">
      <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/></svg>{{ auth.masuk ? 'Akun' : 'Masuk' }}</RouterLink>
  </nav>
</template>

<style scoped>
.header { position: sticky; top: 0; z-index: 20; background: rgba(255, 255, 255, .92); backdrop-filter: blur(10px); border-bottom: 1px solid var(--garis); }
.bar { display: flex; align-items: center; gap: 20px; min-height: 68px; }
.logo { display: flex; align-items: center; gap: 10px; font: 800 1.3rem var(--font-display); color: var(--daun); letter-spacing: -.01em; text-decoration: none; }
.logo:hover { text-decoration: none; }
.nav { display: flex; gap: 4px; margin-left: 12px; }
.nav a { padding: 8px 14px; border-radius: 999px; color: var(--tinta); font-weight: 600; font-size: .96rem; text-decoration: none; }
.nav a:hover { background: var(--lumut); }
.nav a.router-link-active { background: var(--lumut); color: var(--daun); }
.kanan { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.masuk { font-weight: 700; padding: 8px 12px; }
.keluar { font-weight: 600; color: var(--abu); padding: 8px; }
.ikon-btn { position: relative; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; color: var(--daun); background: var(--lumut); }
.ikon-btn:hover { background: #d3e6d7; text-decoration: none; }
.titik { position: absolute; top: -3px; right: -3px; background: var(--tomat); color: #fff; border-radius: 999px; font: 700 .7rem var(--font); min-width: 20px; height: 20px; display: grid; place-items: center; padding: 0 5px; border: 2px solid #fff; }

.footer { background: var(--daun); color: #cfe5d6; padding: 40px 0; margin-top: 24px; }
.foot { display: flex; justify-content: space-between; gap: 28px; flex-wrap: wrap; }
.foot-logo { font: 800 1.4rem var(--font-display); color: #fff; }
.foot p { margin: 6px 0 0; max-width: 360px; }
.foot-link { display: flex; flex-direction: column; gap: 6px; }
.foot-link a { color: #fff; font-weight: 600; }

.tabbar { display: none; }
@media (max-width: 860px) {
  .nav, .gede { display: none; }
  .bar { min-height: 60px; }
  .footer { padding-bottom: 96px; }
  .tabbar {
    display: grid; grid-template-columns: repeat(5, 1fr); position: fixed; left: 0; right: 0; bottom: 0; z-index: 30;
    background: #fff; border-top: 1px solid var(--garis); padding: 6px 4px calc(6px + env(safe-area-inset-bottom));
    box-shadow: 0 -10px 24px -16px rgba(20, 69, 43, .4);
  }
  .tabbar a { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: .72rem; font-weight: 700; color: var(--abu); padding: 4px 0; text-decoration: none; }
  .tabbar svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .tabbar a.on { color: var(--hijau); }
  .tabbar a.on svg { stroke: var(--hijau); fill: var(--lumut); }
}
</style>
