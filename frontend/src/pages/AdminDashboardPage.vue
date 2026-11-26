<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah } from '../utils/format';

const s = ref(null);
const { memuat, error, jalankan } = useMuat(async () => { s.value = await get('/admin/statistik'); });
onMounted(jalankan);
</script>

<template>
  <h1>Dashboard Admin</h1>
  <Alert v-if="error">{{ error }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <template v-else-if="s">
    <h2>Perlu Tindakan</h2>
    <div class="grid" style="margin-bottom: 24px">
      <RouterLink to="/admin/pembayaran" class="stat"><b>{{ s.pembayaran.perlu_verifikasi }}</b>Pembayaran menunggu verifikasi</RouterLink>
      <RouterLink to="/admin/petani" class="stat"><b>{{ s.petani.menunggu }}</b>Petani menunggu verifikasi</RouterLink>
      <RouterLink to="/admin/pengaduan" class="stat"><b>{{ s.pengaduan.baru }}</b>Pengaduan baru</RouterLink>
    </div>
    <h2>Ringkasan</h2>
    <div class="grid">
      <div class="stat"><b>{{ rupiah(s.pembayaran.omzet) }}</b>Total transaksi terverifikasi</div>
      <div class="stat"><b>{{ s.pengguna.pembeli }}</b>Pembeli</div>
      <div class="stat"><b>{{ s.pengguna.petani }}</b>Petani ({{ s.petani.terverifikasi }} terverifikasi)</div>
      <div class="stat"><b>{{ s.produk.aktif }}</b>Produk aktif ({{ s.produk.surplus }} surplus)</div>
      <div class="stat"><b>{{ s.pesanan.total }}</b>Pesanan ({{ s.pesanan.selesai }} selesai)</div>
      <div class="stat"><b>{{ s.donasi.tersedia }}</b>Donasi tersedia</div>
    </div>
  </template>
</template>
