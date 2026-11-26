<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah, angka } from '../utils/format';

const props = defineProps({ surplus: Boolean });
const data = ref([]);
const stokBaru = ref({});
const aksi = useAksi();

const { memuat, error, jalankan } = useMuat(async () => {
  data.value = (await get('/produk/saya/daftar', { surplus: props.surplus ? 1 : '' })).data;
  stokBaru.value = Object.fromEntries(data.value.map((p) => [p.id, p.stok]));
});
onMounted(jalankan);

const simpanStok = (p) => aksi.jalankan(() => patch(`/produk/${p.id}/stok`, { jumlah: Number(stokBaru.value[p.id]) }), `Stok ${p.nama} diperbarui.`).then((ok) => ok && jalankan());
const ubahStatus = (p) => aksi.jalankan(() => patch(`/produk/${p.id}/status`, { status: p.status === 'aktif' ? 'nonaktif' : 'aktif' })).then((ok) => ok && jalankan());
</script>

<template>
  <div class="row-between">
    <h1>{{ surplus ? '🏷️ Panen Surplus Saya' : '🥬 Produk Saya' }}</h1>
    <RouterLink to="/toko/produk/baru" class="btn">+ Tambah Produk</RouterLink>
  </div>
  <p v-if="surplus" class="muted">Tandai produk sebagai surplus dan isi harga khusus lewat tombol Ubah.</p>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Belum ada produk. Tekan "Tambah Produk" untuk memulai.</Kosong>
  <div v-else class="stack">
    <div v-for="p in data" :key="p.id" class="card row" style="align-items: flex-start">
      <div class="produk-foto" style="width: 90px; height: 90px; border-radius: 10px; flex: none; font-size: 2rem">
        <img v-if="p.foto_url" :src="p.foto_url" :alt="p.nama" /><span v-else>🥬</span>
      </div>
      <div style="flex: 1 1 220px">
        <strong>{{ p.nama }}</strong> <StatusBadge :status="p.status" /> <span v-if="p.is_surplus" class="badge badge-surplus">Surplus</span><br />
        <span class="harga">{{ rupiah(p.harga_efektif) }}/{{ p.satuan }}</span>
        <span v-if="p.is_surplus" class="coret"> {{ rupiah(p.harga) }}</span>
        <span class="muted"> · {{ p.kategori }}</span>
        <div class="row" style="margin-top: 8px; gap: 8px">
          <label class="muted" :for="`stok${p.id}`">Stok ({{ p.satuan }}):</label>
          <input :id="`stok${p.id}`" v-model="stokBaru[p.id]" type="number" min="0" step="any" class="input" style="width: 110px; min-height: 38px" />
          <button class="btn btn-sm" :disabled="aksi.sibuk.value || Number(stokBaru[p.id]) === Number(p.stok)" @click="simpanStok(p)">Simpan Stok</button>
        </div>
      </div>
      <div class="row">
        <RouterLink :to="`/toko/produk/${p.id}/ubah`" class="btn btn-outline btn-sm">Ubah</RouterLink>
        <button v-if="p.status !== 'diblokir'" class="btn btn-outline btn-sm" :disabled="aksi.sibuk.value" @click="ubahStatus(p)">{{ p.status === 'aktif' ? 'Sembunyikan' : 'Tampilkan' }}</button>
      </div>
    </div>
  </div>
</template>
