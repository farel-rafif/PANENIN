<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah, angka, tanggal } from '../utils/format';

const ringkasan = ref({});
const produk = ref([]);
const selesai = ref([]);
const { memuat, error, jalankan } = useMuat(async () => {
  const [r, p] = await Promise.all([get('/pesanan/ringkasan-penjualan'), get('/pesanan/masuk', { status: 'selesai' })]);
  ringkasan.value = r.ringkasan; produk.value = r.produk; selesai.value = p.data;
});
onMounted(jalankan);
</script>

<template>
  <h1>💰 Riwayat Penjualan</h1>
  <Alert v-if="error">{{ error }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <template v-else>
    <div class="grid" style="margin-bottom: 24px">
      <div class="stat"><b>{{ rupiah(ringkasan.pendapatan) }}</b>Pendapatan (pesanan selesai)</div>
      <div class="stat"><b>{{ rupiah(ringkasan.dalam_proses) }}</b>Dalam proses</div>
      <div class="stat"><b>{{ ringkasan.pesanan_selesai }}</b>Pesanan selesai</div>
    </div>
    <h2>Produk Terlaris</h2>
    <Kosong v-if="!produk.length">Belum ada penjualan yang selesai.</Kosong>
    <div v-else class="table-wrap"><table>
      <thead><tr><th>Produk</th><th>Terjual</th><th>Pendapatan</th></tr></thead>
      <tbody><tr v-for="p in produk" :key="p.nama + p.satuan"><td>{{ p.nama }}</td><td>{{ angka(p.terjual) }} {{ p.satuan }}</td><td>{{ rupiah(p.pendapatan) }}</td></tr></tbody>
    </table></div>
    <h2 style="margin-top: 28px">Pesanan Selesai</h2>
    <Kosong v-if="!selesai.length">Belum ada.</Kosong>
    <div v-else class="table-wrap"><table>
      <thead><tr><th>Kode</th><th>Tanggal</th><th>Pembeli</th><th>Subtotal</th></tr></thead>
      <tbody><tr v-for="s in selesai" :key="s.id"><td>{{ s.kode }}</td><td>{{ tanggal(s.dibuat_pada) }}</td><td>{{ s.pembeli }}</td><td>{{ rupiah(s.subtotal) }}</td></tr></tbody>
    </table></div>
  </template>
</template>
