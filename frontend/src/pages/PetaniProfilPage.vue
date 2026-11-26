<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';

const route = useRoute();
const petani = ref(null);
const produk = ref([]);
const { memuat, error, jalankan } = useMuat(async () => {
  const [a, b] = await Promise.all([get(`/petani/${route.params.id}`), get('/produk', { petani: route.params.id, per: 48 })]);
  petani.value = a.data; produk.value = b.data;
});
onMounted(jalankan);
</script>

<template>
  <div class="wadah halaman">
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <template v-else-if="petani">
      <div class="card card-krem" style="margin-bottom: 28px; padding: 26px">
        <h1>🌾 {{ petani.nama_usaha }}</h1>
        <p class="muted">📍 {{ petani.kota || 'Lokasi belum diisi' }} · <span class="badge badge-hijau">Petani Terverifikasi</span></p>
        <p style="margin: 0; white-space: pre-line">{{ petani.deskripsi || 'Petani ini belum menulis deskripsi.' }}</p>
      </div>
      <h2>Produk dari {{ petani.nama_usaha }}</h2>
      <Kosong v-if="!produk.length">Belum ada produk yang dijual.</Kosong>
      <div v-else class="grid"><ProdukCard v-for="p in produk" :key="p.id" :p="p" /></div>
    </template>
  </div>
</template>
