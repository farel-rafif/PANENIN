<script setup>
import { onMounted, computed } from 'vue';
import { useKeranjang } from '../stores/keranjang';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah, angka } from '../utils/format';

const keranjang = useKeranjang();
const aksi = useAksi();
const { memuat, error, jalankan } = useMuat(() => keranjang.muat());
onMounted(jalankan);

const grup = computed(() => {
  const m = new Map();
  for (const i of keranjang.items) {
    if (!m.has(i.petani_id)) m.set(i.petani_id, { petani: i.petani, items: [] });
    m.get(i.petani_id).items.push(i);
  }
  return [...m.values()];
});
const adaTidakTersedia = computed(() => keranjang.items.some((i) => !i.tersedia || i.stok < i.jumlah));

const ubah = (i, v) => aksi.jalankan(() => keranjang.ubah(i.produk_id, Number(v)));
const hapus = (i) => aksi.jalankan(() => keranjang.hapus(i.produk_id));
</script>

<template>
  <div class="wadah halaman">
    <h1>🛒 Keranjang Belanja</h1>
    <Alert v-if="error">{{ error }}</Alert>
    <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <template v-else-if="!keranjang.items.length">
      <Kosong>Keranjang Anda masih kosong.</Kosong>
      <p class="center"><RouterLink to="/marketplace" class="btn">Mulai Belanja</RouterLink></p>
    </template>
    <template v-else>
      <div v-for="g in grup" :key="g.petani" class="card" style="margin-bottom: 16px">
        <h3>🌾 {{ g.petani }}</h3>
        <div v-for="i in g.items" :key="i.produk_id" class="row-between" style="padding: 10px 0; border-top: 1px solid var(--garis)">
          <div style="flex: 1 1 200px">
            <strong>{{ i.nama }}</strong><br />
            <span class="muted">{{ rupiah(i.harga) }}/{{ i.satuan }} · stok {{ angka(i.stok) }}</span>
            <div v-if="!i.tersedia" class="badge badge-merah">Tidak dijual lagi</div>
            <div v-else-if="i.stok < i.jumlah" class="badge badge-merah">Stok kurang</div>
          </div>
          <div class="row">
            <input :value="i.jumlah" type="number" :min="i.min_pembelian" step="any" class="input" style="width: 100px" @change="ubah(i, $event.target.value)" />
            <span>{{ i.satuan }}</span>
            <strong style="min-width: 100px; text-align: right">{{ rupiah(i.subtotal) }}</strong>
            <button class="btn btn-danger btn-sm" @click="hapus(i)">Hapus</button>
          </div>
        </div>
      </div>
      <div class="card card-krem row-between sticky-bar">
        <div><span class="muted">Total belanja</span><div class="harga" style="font-size: 1.6rem">{{ rupiah(keranjang.total) }}</div></div>
        <RouterLink to="/checkout" class="btn" :class="{ 'disabled': adaTidakTersedia }" :style="adaTidakTersedia ? 'pointer-events:none;opacity:.5' : ''">Lanjut ke Pemesanan</RouterLink>
      </div>
    </template>
  </div>
</template>
