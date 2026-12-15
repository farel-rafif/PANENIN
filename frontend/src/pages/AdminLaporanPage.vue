<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah, angka, tanggal } from '../utils/format';

const d = ref(null);
const { memuat, error, jalankan } = useMuat(async () => { d.value = await get('/admin/laporan'); });
onMounted(jalankan);
</script>

<template>
  <div class="row-between"><h1>Laporan Aktivitas</h1><RouterLink to="/dampak" class="btn btn-outline btn-sm">Lihat indikator dampak sosial</RouterLink></div>
  <Alert v-if="error">{{ error }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <template v-else-if="d">
    <h2>Transaksi Terverifikasi (14 hari terakhir)</h2>
    <Kosong v-if="!d.harian.length">Belum ada transaksi terverifikasi.</Kosong>
    <div v-else class="table-wrap"><table>
      <thead><tr><th>Tanggal</th><th>Jumlah transaksi</th><th>Total</th></tr></thead>
      <tbody><tr v-for="h in d.harian" :key="h.tanggal"><td>{{ h.tanggal }}</td><td>{{ h.transaksi }}</td><td>{{ rupiah(h.omzet) }}</td></tr></tbody>
    </table></div>

    <h2 style="margin-top: 28px">Produk Terlaris</h2>
    <Kosong v-if="!d.terlaris.length">Belum ada data.</Kosong>
    <div v-else class="table-wrap"><table>
      <thead><tr><th>Produk</th><th>Terjual</th><th>Nilai</th></tr></thead>
      <tbody><tr v-for="p in d.terlaris" :key="p.nama + p.satuan"><td>{{ p.nama }}</td><td>{{ angka(p.terjual) }} {{ p.satuan }}</td><td>{{ rupiah(p.pendapatan) }}</td></tr></tbody>
    </table></div>

    <h2 style="margin-top: 28px">Aktivitas Penting Admin</h2>
    <Kosong v-if="!d.log.length">Belum ada aktivitas.</Kosong>
    <div v-else class="table-wrap"><table>
      <thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th><th>Detail</th></tr></thead>
      <tbody><tr v-for="l in d.log" :key="l.id"><td>{{ tanggal(l.dibuat_pada, true) }}</td><td>{{ l.pelaku || '-' }}</td><td>{{ l.aksi }}</td><td>{{ l.detail }}</td></tr></tbody>
    </table></div>
  </template>
</template>
