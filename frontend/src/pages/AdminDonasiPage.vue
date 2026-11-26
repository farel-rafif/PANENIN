<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { angka, tanggal } from '../utils/format';

const data = ref([]);
const aksi = useAksi();
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/donasi/admin/daftar')).data; });
onMounted(jalankan);
const tutup = (d) => aksi.jalankan(() => patch(`/donasi/${d.id}/tutup`)).then((ok) => ok && jalankan());
</script>

<template>
  <h1>Pengawasan Donasi (Panen Peduli)</h1>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Belum ada donasi.</Kosong>
  <div v-else class="table-wrap"><table>
    <thead><tr><th>Hasil panen</th><th>Petani</th><th>Sisa</th><th>Permintaan</th><th>Batas</th><th>Status</th><th></th></tr></thead>
    <tbody><tr v-for="d in data" :key="d.id">
      <td>{{ d.nama_produk }}</td><td>{{ d.petani }}</td><td>{{ angka(d.jumlah) }} {{ d.satuan }}</td>
      <td>{{ d.jumlah_permintaan }} ({{ d.jumlah_selesai }} selesai)</td><td>{{ tanggal(d.batas_waktu) }}</td><td><StatusBadge :status="d.status" /></td>
      <td><button v-if="d.status === 'tersedia'" class="btn btn-danger btn-sm" @click="tutup(d)">Tutup</button></td>
    </tr></tbody>
  </table></div>
</template>
