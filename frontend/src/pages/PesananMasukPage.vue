<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah, angka, tanggal, METODE } from '../utils/format';

const data = ref([]);
const filter = ref('');
const aksi = useAksi();
const TAB = [['', 'Semua'], ['diproses', 'Perlu diproses'], ['dikirim', 'Dikirim'], ['siap_diambil', 'Siap diambil'], ['selesai', 'Selesai']];

const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/pesanan/masuk', { status: filter.value })).data; });
onMounted(jalankan);
const pilih = (v) => { filter.value = v; jalankan(); };
const ubah = (ps, status) => aksi.jalankan(() => patch(`/pesanan/${ps.id}/status`, { status })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>📦 Pesanan Masuk</h1>
  <div class="tabs"><button v-for="[v, n] in TAB" :key="v" class="tab" :class="{ aktif: filter === v }" @click="pilih(v)">{{ n }}</button></div>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Belum ada pesanan pada kategori ini.</Kosong>
  <div v-else class="stack">
    <div v-for="ps in data" :key="ps.id" class="card">
      <div class="row-between"><strong>{{ ps.kode }}</strong><StatusBadge :status="ps.status" /></div>
      <p class="muted" style="margin: 2px 0 8px">{{ tanggal(ps.dibuat_pada, true) }} · Pembeli: {{ ps.pembeli }} · {{ ps.telepon_penerima }}</p>
      <p v-for="i in ps.item" :key="i.produk_id" style="margin: 2px 0">• {{ i.nama }} — {{ angka(i.jumlah) }} {{ i.satuan }} ({{ rupiah(i.subtotal) }})</p>
      <p style="margin: 8px 0"><strong>Subtotal {{ rupiah(ps.subtotal) }}</strong> · {{ METODE[ps.metode] }}</p>
      <p v-if="ps.metode === 'antar_petani'" class="muted" style="margin: 0 0 8px">🚚 Antar ke: {{ ps.nama_penerima }}, {{ ps.alamat_tujuan }}</p>
      <p v-else class="muted" style="margin: 0 0 8px">📍 Diambil oleh: {{ ps.nama_penerima }}</p>
      <p v-if="ps.catatan" class="muted" style="margin: 0 0 8px">Catatan pembeli: {{ ps.catatan }}</p>
      <div class="row">
        <button v-if="ps.status === 'diproses' && ps.metode === 'antar_petani'" class="btn btn-sm" :disabled="aksi.sibuk.value" @click="ubah(ps, 'dikirim')">Tandai Sudah Dikirim</button>
        <button v-if="ps.status === 'diproses' && ps.metode === 'ambil_langsung'" class="btn btn-sm" :disabled="aksi.sibuk.value" @click="ubah(ps, 'siap_diambil')">Tandai Siap Diambil</button>
        <button v-if="['dikirim', 'siap_diambil'].includes(ps.status)" class="btn btn-outline btn-sm" :disabled="aksi.sibuk.value" @click="ubah(ps, 'selesai')">Tandai Selesai</button>
      </div>
    </div>
  </div>
</template>
