<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';

const props = defineProps({ surplus: Boolean });
const route = useRoute();
const router = useRouter();

const f = reactive({
  cari: route.query.cari || '', kategori: route.query.kategori || '',
  min: route.query.min || '', max: route.query.max || '', urut: route.query.urut || 'terbaru',
  halaman: Number(route.query.halaman) || 1
});
const kategori = ref([]);
const hasil = ref({ data: [], total: 0, per: 12 });

const { memuat, error, jalankan } = useMuat(async () => {
  hasil.value = await get('/produk', { ...f, surplus: props.surplus ? 1 : '' });
});

function terapkan(resetHalaman = true) {
  if (resetHalaman) f.halaman = 1;
  router.replace({ query: Object.fromEntries(Object.entries(f).filter(([k, v]) => v && !(k === 'halaman' && v === 1) && !(k === 'urut' && v === 'terbaru'))) });
  jalankan();
}
const totalHalaman = () => Math.max(1, Math.ceil(hasil.value.total / hasil.value.per));
function pindah(n) { f.halaman = n; terapkan(false); window.scrollTo({ top: 0 }); }

onMounted(async () => {
  jalankan();
  try { kategori.value = (await get('/kategori')).data; } catch { /* abaikan */ }
});
watch(() => f.kategori, () => terapkan());
</script>

<template>
  <section class="page-head">
    <div class="wadah">
      <h1>{{ surplus ? 'Panen Surplus' : 'Marketplace Pertanian' }}</h1>
      <p>{{ surplus ? 'Hasil panen berlebih dengan harga khusus. Masih segar, lebih hemat.' : 'Sayur, buah, beras, dan rempah langsung dari petani.' }}</p>
    </div>
  </section>
  <div class="wadah halaman" style="padding-top: 8px">
    <div class="card" style="margin-bottom: 24px">
      <div class="row" style="align-items: flex-end">
        <div class="field" style="flex: 2 1 200px; margin: 0"><label>Cari produk</label>
          <input v-model="f.cari" class="input" placeholder="Contoh: tomat" @keyup.enter="terapkan()" /></div>
        <div class="field" style="flex: 1 1 150px; margin: 0"><label>Kategori</label>
          <select v-model="f.kategori" class="input"><option value="">Semua</option><option v-for="k in kategori" :key="k.id" :value="k.slug">{{ k.nama }}</option></select></div>
        <div class="field" style="flex: 1 1 110px; margin: 0"><label>Harga min</label><input v-model="f.min" type="number" min="0" class="input" /></div>
        <div class="field" style="flex: 1 1 110px; margin: 0"><label>Harga maks</label><input v-model="f.max" type="number" min="0" class="input" /></div>
        <div class="field" style="flex: 1 1 140px; margin: 0"><label>Urutkan</label>
          <select v-model="f.urut" class="input" @change="terapkan()"><option value="terbaru">Terbaru</option><option value="termurah">Termurah</option><option value="termahal">Termahal</option></select></div>
        <button class="btn" @click="terapkan()">Terapkan</button>
      </div>
    </div>

    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat produk...</p>
    <Kosong v-else-if="!hasil.data.length">Produk tidak ditemukan. Coba kata kunci atau filter lain.</Kosong>
    <template v-else>
      <p class="muted">{{ hasil.total }} produk ditemukan</p>
      <div class="grid"><ProdukCard v-for="p in hasil.data" :key="p.id" :p="p" /></div>
      <div v-if="totalHalaman() > 1" class="row" style="justify-content: center; margin-top: 24px">
        <button class="btn btn-outline btn-sm" :disabled="f.halaman <= 1" @click="pindah(f.halaman - 1)">← Sebelumnya</button>
        <span>Halaman {{ f.halaman }} dari {{ totalHalaman() }}</span>
        <button class="btn btn-outline btn-sm" :disabled="f.halaman >= totalHalaman()" @click="pindah(f.halaman + 1)">Berikutnya →</button>
      </div>
    </template>
  </div>
</template>
