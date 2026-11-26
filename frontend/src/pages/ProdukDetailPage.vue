<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { get } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { useAuth } from '../stores/auth';
import { useKeranjang } from '../stores/keranjang';
import { rupiah, angka, tanggal } from '../utils/format';

const route = useRoute();
const router = useRouter();
const auth = useAuth();
const keranjang = useKeranjang();
const p = ref(null);
const ulasan = ref([]);
const jumlah = ref(1);
const aksi = useAksi();

const { memuat, error, jalankan } = useMuat(async () => {
  const d = await get(`/produk/${route.params.id}`);
  p.value = d.data; ulasan.value = d.ulasan;
  jumlah.value = Number(d.data.min_pembelian) || 1;
});
onMounted(jalankan);

async function tambah(langsung = false) {
  if (!auth.masuk) return router.push({ path: '/login', query: { kembali: route.fullPath } });
  const ok = await aksi.jalankan(() => keranjang.tambah(p.value.id, Number(jumlah.value)), 'Produk masuk ke keranjang.');
  if (ok && langsung) router.push('/keranjang');
}
</script>

<template>
  <div class="wadah halaman">
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat produk...</p>
    <template v-else-if="p">
      <div class="grid-2" style="align-items: start">
        <div class="produk-foto card" style="padding: 0; font-size: 6rem">
          <img v-if="p.foto_url" :src="p.foto_url" :alt="p.nama" /><span v-else>🥬</span>
        </div>
        <div>
          <span v-if="p.is_surplus" class="badge badge-surplus">Panen Surplus</span>
          <h1>{{ p.nama }}</h1>
          <p class="muted">{{ p.kategori }} · <RouterLink :to="`/petani/${p.petani_id}`">{{ p.petani }}</RouterLink> · {{ p.lokasi || p.kota_petani }}</p>
          <p class="harga" style="font-size: 1.7rem; margin: 6px 0">
            {{ rupiah(p.harga_efektif) }}<small>/{{ p.satuan }}</small>
            <span v-if="p.is_surplus" class="coret"> {{ rupiah(p.harga) }}</span>
          </p>
          <p>Stok: <strong>{{ angka(p.stok) }} {{ p.satuan }}</strong> · Minimal beli {{ angka(p.min_pembelian) }} {{ p.satuan }}</p>
          <p v-if="p.rating">⭐ {{ p.rating }} ({{ ulasan.length }} ulasan)</p>
          <p style="white-space: pre-line">{{ p.deskripsi || 'Belum ada deskripsi.' }}</p>

          <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
          <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }} <RouterLink to="/keranjang">Lihat keranjang</RouterLink></Alert>

          <div v-if="auth.role === 'farmer' || auth.role === 'admin'" class="alert alert-info">Akun {{ auth.role === 'admin' ? 'admin' : 'petani' }} tidak dapat berbelanja. Gunakan akun pembeli.</div>
          <div v-else-if="p.stok <= 0" class="alert alert-error">Stok sedang habis.</div>
          <div v-else class="row">
            <input v-model="jumlah" type="number" :min="p.min_pembelian" :max="p.stok" step="any" class="input" style="width: 120px" aria-label="Jumlah" />
            <span>{{ p.satuan }}</span>
            <button class="btn btn-outline" :disabled="aksi.sibuk.value" @click="tambah(false)">+ Keranjang</button>
            <button class="btn" :disabled="aksi.sibuk.value" @click="tambah(true)">Beli Sekarang</button>
          </div>
        </div>
      </div>

      <h2 style="margin-top: 36px">Ulasan Pembeli</h2>
      <Kosong v-if="!ulasan.length">Belum ada ulasan untuk produk ini.</Kosong>
      <div v-else class="stack">
        <div v-for="u in ulasan" :key="u.id" class="card">
          <strong>{{ u.nama }}</strong> · {{ '⭐'.repeat(u.rating) }} <span class="muted">· {{ tanggal(u.dibuat_pada) }}</span>
          <p style="margin: 6px 0 0">{{ u.komentar || '' }}</p>
        </div>
      </div>
    </template>
  </div>
</template>
