<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useAuth } from '../stores/auth';
import { useMuat } from '../composables/useAsync';
import { rupiah } from '../utils/format';

const auth = useAuth();
const petani = ref(null);
const ringkasan = ref({});
const jumlahProduk = ref(0);

const { memuat, error, jalankan } = useMuat(async () => {
  const [p, r] = await Promise.all([get('/produk/saya/daftar'), get('/pesanan/ringkasan-penjualan')]);
  petani.value = p.petani; jumlahProduk.value = p.data.length; ringkasan.value = r.ringkasan;
});
onMounted(jalankan);
</script>

<template>
  <h1>Halo, {{ auth.pengguna.nama }} 🌾</h1>
  <Alert v-if="error">{{ error }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <template v-else-if="petani">
    <div v-if="petani.status_verifikasi !== 'terverifikasi'" class="alert alert-info">
      <template v-if="petani.status_verifikasi === 'menunggu'">⏳ Akun Anda sedang diperiksa admin. Anda bisa berjualan setelah terverifikasi.</template>
      <template v-else-if="petani.status_verifikasi === 'ditolak'">❌ Verifikasi ditolak: {{ petani.catatan_admin }}. <RouterLink to="/toko/profil">Perbaiki profil dan ajukan lagi</RouterLink></template>
      <template v-else>Langkah pertama: <RouterLink to="/toko/profil">lengkapi profil usaha tani dan ajukan verifikasi</RouterLink> agar bisa berjualan.</template>
    </div>

    <div class="grid" style="margin-bottom: 24px">
      <div class="stat"><b>{{ jumlahProduk }}</b>Produk saya</div>
      <div class="stat"><b>{{ ringkasan.perlu_diproses }}</b>Pesanan perlu diproses</div>
      <div class="stat"><b>{{ rupiah(ringkasan.dalam_proses) }}</b>Penjualan dalam proses</div>
      <div class="stat"><b>{{ rupiah(ringkasan.pendapatan) }}</b>Pendapatan selesai</div>
    </div>

    <div class="row">
      <RouterLink to="/toko/produk/baru" class="btn">+ Tambah Produk</RouterLink>
      <RouterLink to="/toko/pesanan" class="btn btn-outline">Lihat Pesanan Masuk</RouterLink>
      <RouterLink to="/toko/donasi" class="btn btn-outline">Buat Donasi</RouterLink>
    </div>
  </template>
</template>
