<script setup>
import { reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../stores/auth';
import { useKeranjang } from '../stores/keranjang';
import { useAksi } from '../composables/useAsync';

const route = useRoute();
const router = useRouter();
const auth = useAuth();
const keranjang = useKeranjang();
const f = reactive({ email: '', password: '' });
const aksi = useAksi();

async function masuk() {
  const ok = await aksi.jalankan(() => auth.login(f.email, f.password).then(() => true));
  if (ok) {
    keranjang.muat().catch(() => {});
    router.push(route.query.kembali || auth.beranda);
  }
}
</script>

<template>
  <div class="auth">
    <aside class="auth-panel">
      <h2>Selamat datang kembali di PANENIN.</h2>
      <p>Masuk untuk berbelanja, mengelola produk, atau memantau pesanan Anda.</p>
      <ul>
        <li><span>🥬</span><div><strong>Segar dari kebun</strong><br />Beli langsung dari petani terverifikasi.</div></li>
        <li><span>💳</span><div><strong>Satu kali transfer</strong><br />Belanja dari banyak petani, bayar sekali.</div></li>
      </ul>
    </aside>
    <div class="auth-form">
      <h1>Masuk</h1>
      <Alert v-if="route.query.info" tipe="info">{{ route.query.info }}</Alert>
      <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
      <div class="field"><label for="email">Email</label><input id="email" v-model="f.email" type="email" class="input" autocomplete="email" @keyup.enter="masuk" /></div>
      <div class="field"><label for="pw">Kata sandi</label><input id="pw" v-model="f.password" type="password" class="input" autocomplete="current-password" @keyup.enter="masuk" /></div>
      <button class="btn btn-block" :disabled="aksi.sibuk.value" @click="masuk">{{ aksi.sibuk.value ? 'Memproses...' : 'Masuk' }}</button>
      <p class="center" style="margin-top: 20px">Belum punya akun? <RouterLink to="/daftar"><strong>Daftar di sini</strong></RouterLink></p>
    </div>
  </div>
</template>
