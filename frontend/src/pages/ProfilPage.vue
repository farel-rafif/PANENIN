<script setup>
import { reactive } from 'vue';
import { put } from '../services/api';
import { useAuth } from '../stores/auth';
import { useAksi } from '../composables/useAsync';

const auth = useAuth();
const f = reactive({ ...auth.pengguna });
const pw = reactive({ password_lama: '', password_baru: '' });
const a1 = useAksi();
const a2 = useAksi();

async function simpan() {
  const r = await a1.jalankan(() => put('/pengguna/profil', f));
  if (r) auth.perbaruiPengguna(r.pengguna);
}
async function ganti() {
  const r = await a2.jalankan(() => put('/pengguna/password', pw));
  if (r) { pw.password_lama = ''; pw.password_baru = ''; }
}
</script>

<template>
  <div :class="auth.role === 'buyer' ? 'wadah halaman' : ''" style="max-width: 640px">
    <h1>Profil Saya</h1>
    <div class="card" style="margin-bottom: 20px">
      <Alert v-if="a1.galat.value">{{ a1.galat.value }}</Alert>
      <Alert v-if="a1.pesan.value" tipe="ok">{{ a1.pesan.value }}</Alert>
      <div class="field"><label>Email</label><input :value="f.email" class="input" disabled /></div>
      <div class="field"><label>Nama</label><input v-model="f.nama" class="input" /></div>
      <div class="field"><label>Nomor telepon</label><input v-model="f.no_telepon" class="input" /></div>
      <div class="field"><label>Alamat</label><textarea v-model="f.alamat" class="input" /></div>
      <div class="field"><label>Kota</label><input v-model="f.kota" class="input" /></div>
      <template v-if="auth.role === 'buyer'">
        <div class="field"><label>Nama bisnis (opsional)</label><input v-model="f.nama_bisnis" class="input" /></div>
        <div class="field"><label>Jenis bisnis</label>
          <select v-model="f.jenis_bisnis" class="input"><option value="">-</option><option>Restoran</option><option>Toko / Warung</option><option>Katering</option><option>Pedagang</option><option>UMKM</option><option>Lainnya</option></select></div>
      </template>
      <button class="btn" :disabled="a1.sibuk.value" @click="simpan">Simpan Profil</button>
    </div>

    <div class="card">
      <h2>Ganti Kata Sandi</h2>
      <Alert v-if="a2.galat.value">{{ a2.galat.value }}</Alert>
      <Alert v-if="a2.pesan.value" tipe="ok">{{ a2.pesan.value }}</Alert>
      <div class="field"><label>Kata sandi lama</label><PasswordInput v-model="pw.password_lama" autocomplete="current-password" /></div>
      <div class="field"><label>Kata sandi baru</label><PasswordInput v-model="pw.password_baru" autocomplete="new-password" /></div>
      <button class="btn btn-outline" :disabled="a2.sibuk.value" @click="ganti">Ganti Kata Sandi</button>
    </div>
  </div>
</template>
