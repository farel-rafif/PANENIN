<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';

const data = ref([]);
const filter = ref('menunggu');
const catatan = ref({});
const aksi = useAksi();
const TAB = [['menunggu', 'Menunggu'], ['terverifikasi', 'Terverifikasi'], ['ditolak', 'Ditolak'], ['belum', 'Belum diajukan'], ['', 'Semua']];

const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/petani/admin/daftar', { status: filter.value })).data; });
onMounted(jalankan);
const pilih = (v) => { filter.value = v; jalankan(); };
const putuskan = (p, status) => aksi.jalankan(() => patch(`/petani/admin/${p.id}/verifikasi`, { status, catatan: catatan.value[p.id] })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>Verifikasi Petani</h1>
  <div class="tabs"><button v-for="[v, n] in TAB" :key="v" class="tab" :class="{ aktif: filter === v }" @click="pilih(v)">{{ n }}</button></div>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Tidak ada data.</Kosong>
  <div v-else class="stack">
    <div v-for="p in data" :key="p.id" class="card">
      <div class="row-between"><strong>{{ p.nama_usaha }}</strong><StatusBadge :status="p.status_verifikasi" /></div>
      <p class="muted" style="margin: 2px 0 8px">{{ p.nama }} · {{ p.email }} · {{ p.kontak || 'tanpa kontak' }}</p>
      <p style="margin: 0">📍 {{ p.alamat || '-' }}, {{ p.kota || '-' }}</p>
      <p v-if="p.deskripsi" class="muted">{{ p.deskripsi }}</p>
      <div v-if="p.status_verifikasi === 'menunggu'" style="margin-top: 10px">
        <input v-model="catatan[p.id]" class="input" placeholder="Catatan / alasan penolakan (wajib jika ditolak)" style="margin-bottom: 8px" />
        <div class="row">
          <button class="btn btn-sm" :disabled="aksi.sibuk.value" @click="putuskan(p, 'terverifikasi')">Verifikasi</button>
          <button class="btn btn-danger btn-sm" :disabled="aksi.sibuk.value" @click="putuskan(p, 'ditolak')">Tolak</button>
        </div>
      </div>
      <p v-if="p.status_verifikasi === 'ditolak'" class="muted">Alasan: {{ p.catatan_admin }}</p>
    </div>
  </div>
</template>
