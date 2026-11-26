<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah, angka } from '../utils/format';

const data = ref([]);
const cari = ref('');
const aksi = useAksi();
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/produk/admin/daftar', { cari: cari.value })).data; });
onMounted(jalankan);
const ubah = (p, status) => aksi.jalankan(() => patch(`/produk/admin/${p.id}/status`, { status })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>Moderasi Produk</h1>
  <div class="row" style="margin-bottom: 16px"><input v-model="cari" class="input" placeholder="Cari nama produk" style="max-width: 320px" @keyup.enter="jalankan" /><button class="btn" @click="jalankan">Cari</button></div>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Tidak ada produk.</Kosong>
  <div v-else class="table-wrap"><table>
    <thead><tr><th>Produk</th><th>Petani</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th></th></tr></thead>
    <tbody><tr v-for="p in data" :key="p.id">
      <td>{{ p.nama }} <span v-if="p.is_surplus" class="badge badge-surplus">Surplus</span></td><td>{{ p.petani }}</td><td>{{ p.kategori }}</td>
      <td>{{ rupiah(p.harga) }}/{{ p.satuan }}</td><td>{{ angka(p.stok) }}</td><td><StatusBadge :status="p.status" /></td>
      <td>
        <button v-if="p.status !== 'diblokir'" class="btn btn-danger btn-sm" :disabled="aksi.sibuk.value" @click="ubah(p, 'diblokir')">Blokir</button>
        <button v-else class="btn btn-outline btn-sm" :disabled="aksi.sibuk.value" @click="ubah(p, 'aktif')">Buka Blokir</button>
      </td>
    </tr></tbody>
  </table></div>
</template>
