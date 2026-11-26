<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth';
import { useAksi } from '../composables/useAsync';

const router = useRouter();
const auth = useAuth();
const f = reactive({ role: 'buyer', nama: '', email: '', no_telepon: '', kota: '', password: '', bisnis: false, nama_bisnis: '', jenis_bisnis: '' });
const aksi = useAksi();

async function daftar() {
  const payload = { ...f, nama_bisnis: f.bisnis ? f.nama_bisnis : '', jenis_bisnis: f.bisnis ? f.jenis_bisnis : '' };
  const ok = await aksi.jalankan(() => auth.daftar(payload).then(() => true));
  if (ok) router.push(f.role === 'farmer' ? '/toko/profil' : '/marketplace');
}
</script>

<template>
  <div class="auth">
    <aside class="auth-panel">
      <h2>Bergabung dengan PANENIN.</h2>
      <p>Pembeli mendapat hasil panen segar. Petani mendapat pasar yang lebih luas.</p>
      <ul>
        <li><span>🛒</span><div><strong>Pembeli</strong><br />Individu, restoran, toko, katering, dan UMKM.</div></li>
        <li><span>🌾</span><div><strong>Petani</strong><br />Atur harga dan stok sendiri, tanpa perantara.</div></li>
      </ul>
    </aside>
    <div class="auth-form">
      <h1>Daftar akun</h1>
      <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
      <div class="tabs">
        <button class="tab" :class="{ aktif: f.role === 'buyer' }" @click="f.role = 'buyer'">🛒 Saya pembeli</button>
        <button class="tab" :class="{ aktif: f.role === 'farmer' }" @click="f.role = 'farmer'">🌾 Saya petani</button>
      </div>
      <div class="field"><label>Nama lengkap</label><input v-model="f.nama" class="input" autocomplete="name" /></div>
      <div class="field"><label>Email</label><input v-model="f.email" type="email" class="input" autocomplete="email" /></div>
      <div class="field"><label>Nomor telepon / WhatsApp</label><input v-model="f.no_telepon" class="input" autocomplete="tel" /></div>
      <div class="field"><label>Kota</label><input v-model="f.kota" class="input" /></div>
      <div class="field"><label>Kata sandi</label><input v-model="f.password" type="password" class="input" autocomplete="new-password" /><span class="hint">Minimal 8 karakter.</span></div>

      <template v-if="f.role === 'buyer'">
        <label class="check" style="margin-bottom: 14px"><input v-model="f.bisnis" type="checkbox" /> Saya membeli untuk bisnis (restoran, toko, katering, UMKM)</label>
        <template v-if="f.bisnis">
          <div class="field"><label>Nama bisnis</label><input v-model="f.nama_bisnis" class="input" /></div>
          <div class="field"><label>Jenis bisnis</label>
            <select v-model="f.jenis_bisnis" class="input"><option value="">Pilih jenis</option><option>Restoran</option><option>Toko / Warung</option><option>Katering</option><option>Pedagang</option><option>UMKM</option><option>Lainnya</option></select></div>
        </template>
      </template>
      <p v-else class="hint">Setelah mendaftar, lengkapi profil usaha tani lalu ajukan verifikasi agar bisa berjualan.</p>

      <button class="btn btn-block" :disabled="aksi.sibuk.value" @click="daftar">{{ aksi.sibuk.value ? 'Memproses...' : 'Daftar' }}</button>
      <p class="center" style="margin-top: 20px">Sudah punya akun? <RouterLink to="/login"><strong>Masuk</strong></RouterLink></p>
    </div>
  </div>
</template>
