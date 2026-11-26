<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { get, patch, ambilGambarPrivat } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah, tanggal } from '../utils/format';

const data = ref([]);
const filter = ref('menunggu_verifikasi');
const catatan = ref({});
const gambar = ref({});
const aksi = useAksi();
const TAB = [['menunggu_verifikasi', 'Perlu verifikasi'], ['menunggu_pembayaran', 'Belum dibayar'], ['terverifikasi', 'Terverifikasi'], ['ditolak', 'Ditolak'], ['dibatalkan', 'Dibatalkan'], ['', 'Semua']];

const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/pembayaran', { status: filter.value })).data; });
onMounted(jalankan);
onBeforeUnmount(() => Object.values(gambar.value).forEach((u) => URL.revokeObjectURL(u)));
const pilih = (v) => { filter.value = v; jalankan(); };

async function lihat(p) {
  try { gambar.value[p.id] = await ambilGambarPrivat(p.bukti_id); } catch (e) { aksi.galat.value = e.message; }
}
const putuskan = (p, a) => aksi.jalankan(() => patch(`/pembayaran/${p.id}/verifikasi`, { aksi: a, catatan: catatan.value[p.id] })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>Transaksi & Pembayaran</h1>
  <p class="muted">Bukti transfer yang diunggah belum berarti pembayaran berhasil. Periksa mutasi rekening sebelum menyetujui.</p>
  <div class="tabs"><button v-for="[v, n] in TAB" :key="v" class="tab" :class="{ aktif: filter === v }" @click="pilih(v)">{{ n }}</button></div>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Tidak ada transaksi.</Kosong>
  <div v-else class="stack">
    <div v-for="p in data" :key="p.id" class="card">
      <div class="row-between"><strong>{{ p.kode }} · {{ rupiah(p.jumlah) }}</strong><StatusBadge :status="p.status" /></div>
      <p class="muted" style="margin: 2px 0 6px">{{ p.pembeli }} ({{ p.email_pembeli }}) · dibuat {{ tanggal(p.dibuat_pada, true) }}</p>
      <p v-if="p.nama_pengirim" style="margin: 0">Pengirim: <strong>{{ p.nama_pengirim }}</strong> · dikirim {{ tanggal(p.dibayar_pada, true) }}</p>
      <p v-if="p.catatan_admin" class="muted" style="margin: 4px 0 0">Catatan: {{ p.catatan_admin }}</p>
      <div v-if="p.bukti_id" style="margin-top: 8px">
        <button v-if="!gambar[p.id]" class="btn btn-outline btn-sm" @click="lihat(p)">Lihat Bukti Transfer</button>
        <img v-else :src="gambar[p.id]" alt="Bukti transfer" style="max-width: 280px; border-radius: 10px" />
      </div>
      <div v-if="p.status === 'menunggu_verifikasi'" style="margin-top: 10px">
        <input v-model="catatan[p.id]" class="input" placeholder="Catatan (wajib jika ditolak)" style="margin-bottom: 8px" />
        <div class="row">
          <button class="btn btn-sm" :disabled="aksi.sibuk.value" @click="putuskan(p, 'setujui')">Setujui Pembayaran</button>
          <button class="btn btn-danger btn-sm" :disabled="aksi.sibuk.value" @click="putuskan(p, 'tolak')">Tolak</button>
        </div>
      </div>
    </div>
  </div>
</template>
