<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post } from '../services/api';
import { useAuth } from '../stores/auth';
import { useMuat, useAksi } from '../composables/useAsync';
import { tanggal } from '../utils/format';

const auth = useAuth();
const daftar = ref([]);
const f = reactive({ subjek: '', isi: '' });
const aksi = useAksi();
const { memuat, error, jalankan } = useMuat(async () => { daftar.value = (await get('/pengaduan/saya')).data; });
onMounted(jalankan);

async function kirim() {
  const ok = await aksi.jalankan(() => post('/pengaduan', f));
  if (ok) { f.subjek = ''; f.isi = ''; jalankan(); }
}
</script>

<template>
  <div :class="auth.role === 'buyer' ? 'wadah halaman' : ''" style="max-width: 720px">
    <h1>Pengaduan</h1>
    <p class="muted">Ada masalah dengan pesanan, pembayaran, atau pengguna lain? Sampaikan kepada admin.</p>
    <div class="card" style="margin-bottom: 24px">
      <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
      <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }}</Alert>
      <div class="field"><label>Judul</label><input v-model="f.subjek" class="input" /></div>
      <div class="field"><label>Ceritakan masalahnya</label><textarea v-model="f.isi" class="input" /></div>
      <button class="btn" :disabled="aksi.sibuk.value" @click="kirim">Kirim Pengaduan</button>
    </div>
    <h2>Pengaduan Saya</h2>
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <Kosong v-else-if="!daftar.length">Belum ada pengaduan.</Kosong>
    <div v-else class="stack">
      <div v-for="p in daftar" :key="p.id" class="card">
        <div class="row-between"><strong>{{ p.subjek }}</strong><StatusBadge :status="p.status" /></div>
        <p class="muted" style="margin: 2px 0 8px">{{ tanggal(p.dibuat_pada) }}</p>
        <p style="margin: 0; white-space: pre-line">{{ p.isi }}</p>
        <div v-if="p.tanggapan" class="alert alert-ok" style="margin: 10px 0 0"><strong>Tanggapan admin:</strong> {{ p.tanggapan }}</div>
      </div>
    </div>
  </div>
</template>
