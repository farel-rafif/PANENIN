<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { tanggal } from '../utils/format';

const data = ref([]);
const filter = ref('');
const tanggapan = ref({});
const aksi = useAksi();
const TAB = [['', 'Semua'], ['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai']];
const { memuat, error, jalankan } = useMuat(async () => {
  data.value = (await get('/pengaduan', { status: filter.value })).data;
  tanggapan.value = Object.fromEntries(data.value.map((p) => [p.id, p.tanggapan || '']));
});
onMounted(jalankan);
const pilih = (v) => { filter.value = v; jalankan(); };
const kirim = (p, status) => aksi.jalankan(() => patch(`/pengaduan/${p.id}`, { status, tanggapan: tanggapan.value[p.id] })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>Pengaduan Pengguna</h1>
  <div class="tabs"><button v-for="[v, n] in TAB" :key="v" class="tab" :class="{ aktif: filter === v }" @click="pilih(v)">{{ n }}</button></div>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Tidak ada pengaduan.</Kosong>
  <div v-else class="stack">
    <div v-for="p in data" :key="p.id" class="card">
      <div class="row-between"><strong>{{ p.subjek }}</strong><StatusBadge :status="p.status" /></div>
      <p class="muted" style="margin: 2px 0 8px">{{ p.pengguna }} ({{ p.role === 'farmer' ? 'Petani' : 'Pembeli' }}) · {{ p.email }} · {{ tanggal(p.dibuat_pada, true) }}</p>
      <p style="white-space: pre-line">{{ p.isi }}</p>
      <template v-if="p.status !== 'selesai'">
        <textarea v-model="tanggapan[p.id]" class="input" placeholder="Tulis tanggapan untuk pengguna" style="margin-bottom: 8px" />
        <div class="row">
          <button v-if="p.status === 'baru'" class="btn btn-outline btn-sm" :disabled="aksi.sibuk.value" @click="kirim(p, 'diproses')">Tandai Diproses</button>
          <button class="btn btn-sm" :disabled="aksi.sibuk.value" @click="kirim(p, 'selesai')">Selesaikan</button>
        </div>
      </template>
      <div v-else-if="p.tanggapan" class="alert alert-ok" style="margin: 0">Tanggapan: {{ p.tanggapan }}</div>
    </div>
  </div>
</template>
