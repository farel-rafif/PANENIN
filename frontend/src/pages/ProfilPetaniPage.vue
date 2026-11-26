<script setup>
import { reactive, onMounted } from 'vue';
import { get, put, post } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';

const f = reactive({ nama_usaha: '', deskripsi: '', alamat: '', kota: '', kontak: '', status_verifikasi: 'belum', catatan_admin: '' });
const a1 = useAksi();
const a2 = useAksi();

const { memuat, error, jalankan } = useMuat(async () => { Object.assign(f, (await get('/petani/saya')).data); });
onMounted(jalankan);

const simpan = () => a1.jalankan(() => put('/petani/saya', f));
async function ajukan() {
  const ok = await a1.jalankan(() => put('/petani/saya', f));
  if (!ok) return;
  const r = await a2.jalankan(() => post('/petani/saya/verifikasi'));
  if (r) jalankan();
}
</script>

<template>
  <div style="max-width: 640px">
    <h1>Profil & Verifikasi</h1>
    <p>Status verifikasi: <StatusBadge :status="f.status_verifikasi" /></p>
    <Alert v-if="f.status_verifikasi === 'ditolak'">Alasan penolakan: {{ f.catatan_admin }}</Alert>
    <Alert v-if="error">{{ error }}</Alert>
    <div class="card">
      <Alert v-if="a1.galat.value">{{ a1.galat.value }}</Alert>
      <Alert v-if="a2.galat.value">{{ a2.galat.value }}</Alert>
      <Alert v-if="a1.pesan.value || a2.pesan.value" tipe="ok">{{ a2.pesan.value || a1.pesan.value }}</Alert>
      <div class="field"><label>Nama usaha tani</label><input v-model="f.nama_usaha" class="input" /></div>
      <div class="field"><label>Ceritakan usaha tani Anda</label><textarea v-model="f.deskripsi" class="input" /></div>
      <div class="field"><label>Alamat lengkap kebun / tempat pengambilan</label><textarea v-model="f.alamat" class="input" /></div>
      <div class="field"><label>Kota / kabupaten</label><input v-model="f.kota" class="input" /></div>
      <div class="field"><label>Nomor WhatsApp</label><input v-model="f.kontak" class="input" /></div>
      <div class="row">
        <button class="btn btn-outline" :disabled="a1.sibuk.value" @click="simpan">Simpan</button>
        <button v-if="['belum', 'ditolak'].includes(f.status_verifikasi)" class="btn" :disabled="a1.sibuk.value || a2.sibuk.value" @click="ajukan">Simpan & Ajukan Verifikasi</button>
      </div>
    </div>
  </div>
</template>
