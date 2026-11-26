<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { angka, tanggal } from '../utils/format';

const donasi = ref([]);
const permintaan = ref([]);
const f = reactive({ nama_produk: '', jumlah: '', satuan: 'kg', deskripsi: '', lokasi_ambil: '', batas_waktu: '' });
const aksi = useAksi();

const { memuat, error, jalankan } = useMuat(async () => {
  const [d, p] = await Promise.all([get('/donasi/saya/daftar'), get('/donasi/permintaan/masuk')]);
  donasi.value = d.data; permintaan.value = p.data;
});
onMounted(jalankan);

async function buat() {
  const ok = await aksi.jalankan(() => post('/donasi', f));
  if (ok) { Object.assign(f, { nama_produk: '', jumlah: '', deskripsi: '', lokasi_ambil: '', batas_waktu: '' }); jalankan(); }
}
const tutup = (d) => aksi.jalankan(() => patch(`/donasi/${d.id}/tutup`)).then((ok) => ok && jalankan());
const ubah = (p, status) => aksi.jalankan(() => patch(`/donasi/permintaan/${p.id}`, { status })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>💚 Panen Peduli</h1>
  <p class="muted">Tawarkan hasil panen yang masih layak konsumsi sebagai donasi. Tidak ada komisi.</p>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }}</Alert>

  <div class="card" style="max-width: 640px; margin-bottom: 28px">
    <h2>Buat Penawaran Donasi</h2>
    <div class="field"><label>Nama hasil panen</label><input v-model="f.nama_produk" class="input" /></div>
    <div class="row" style="align-items: flex-start">
      <div class="field" style="flex: 2 1 140px"><label>Jumlah</label><input v-model="f.jumlah" type="number" min="0" step="any" class="input" /></div>
      <div class="field" style="flex: 1 1 100px"><label>Satuan</label><input v-model="f.satuan" class="input" /></div>
    </div>
    <div class="field"><label>Keterangan kondisi (opsional)</label><textarea v-model="f.deskripsi" class="input" /></div>
    <div class="field"><label>Lokasi pengambilan</label><input v-model="f.lokasi_ambil" class="input" placeholder="Kosongkan untuk memakai alamat usaha tani" /></div>
    <div class="field"><label>Tersedia sampai tanggal (opsional)</label><input v-model="f.batas_waktu" type="date" class="input" /></div>
    <button class="btn" :disabled="aksi.sibuk.value" @click="buat">Terbitkan Donasi</button>
  </div>

  <h2>Permintaan dari Penerima</h2>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!permintaan.length">Belum ada permintaan.</Kosong>
  <div v-else class="stack" style="margin-bottom: 28px">
    <div v-for="p in permintaan" :key="p.id" class="card">
      <div class="row-between"><strong>{{ p.nama_produk }} — {{ angka(p.jumlah_diminta) }} {{ p.satuan }}</strong><StatusBadge :status="p.status" /></div>
      <p class="muted" style="margin: 4px 0">{{ p.nama_komunitas || p.pemohon }} · {{ p.no_telepon }} · {{ tanggal(p.dibuat_pada) }}</p>
      <p style="margin: 0 0 8px">{{ p.alasan }}</p>
      <div class="row">
        <template v-if="p.status === 'menunggu'">
          <button class="btn btn-sm" :disabled="aksi.sibuk.value" @click="ubah(p, 'disetujui')">Setujui</button>
          <button class="btn btn-danger btn-sm" :disabled="aksi.sibuk.value" @click="ubah(p, 'ditolak')">Tolak</button>
        </template>
        <button v-if="p.status === 'disetujui'" class="btn btn-outline btn-sm" :disabled="aksi.sibuk.value" @click="ubah(p, 'selesai')">Tandai Sudah Diambil</button>
      </div>
    </div>
  </div>

  <h2>Donasi Saya</h2>
  <Kosong v-if="!memuat && !donasi.length">Belum ada penawaran donasi.</Kosong>
  <div v-else class="table-wrap"><table>
    <thead><tr><th>Hasil panen</th><th>Sisa</th><th>Batas</th><th>Status</th><th></th></tr></thead>
    <tbody><tr v-for="d in donasi" :key="d.id">
      <td>{{ d.nama_produk }}</td><td>{{ angka(d.jumlah) }} {{ d.satuan }}</td><td>{{ tanggal(d.batas_waktu) }}</td><td><StatusBadge :status="d.status" /></td>
      <td><button v-if="d.status === 'tersedia'" class="btn btn-outline btn-sm" @click="tutup(d)">Tutup</button></td>
    </tr></tbody>
  </table></div>
</template>
