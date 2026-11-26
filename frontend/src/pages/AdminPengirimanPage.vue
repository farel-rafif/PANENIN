<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah, tanggal, METODE } from '../utils/format';

const data = ref([]);
const filter = ref('');
const TAB = [['', 'Semua'], ['menunggu', 'Menunggu'], ['dikirim', 'Dikirim'], ['siap_diambil', 'Siap diambil'], ['selesai', 'Selesai'], ['dibatalkan', 'Dibatalkan']];
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/pengiriman', { status: filter.value })).data; });
onMounted(jalankan);
const pilih = (v) => { filter.value = v; jalankan(); };
</script>

<template>
  <h1>Pengawasan Pengiriman</h1>
  <div class="tabs"><button v-for="[v, n] in TAB" :key="v" class="tab" :class="{ aktif: filter === v }" @click="pilih(v)">{{ n }}</button></div>
  <Alert v-if="error">{{ error }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Tidak ada data.</Kosong>
  <div v-else class="table-wrap"><table>
    <thead><tr><th>Kode</th><th>Petani</th><th>Pembeli</th><th>Metode</th><th>Status pesanan</th><th>Status kirim</th><th>Subtotal</th><th>Tanggal</th></tr></thead>
    <tbody><tr v-for="p in data" :key="p.id">
      <td>{{ p.kode }}</td><td>{{ p.petani }}</td><td>{{ p.pembeli }}</td><td>{{ METODE[p.metode] }}</td>
      <td><StatusBadge :status="p.status" /></td><td><StatusBadge :status="p.status_pengiriman" /></td>
      <td>{{ rupiah(p.subtotal) }}</td><td>{{ tanggal(p.dibuat_pada) }}</td>
    </tr></tbody>
  </table></div>
</template>
