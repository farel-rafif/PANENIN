<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { get, post } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { useAuth } from '../stores/auth';
import { angka, tanggal } from '../utils/format';

const auth = useAuth();
const router = useRouter();
const donasi = ref([]);
const saya = ref([]);
const terbuka = ref(null);
const form = reactive({ jumlah_diminta: '', nama_komunitas: '', no_telepon: '', alasan: '' });
const aksi = useAksi();

const { memuat, error, jalankan } = useMuat(async () => {
  donasi.value = (await get('/donasi')).data;
  if (auth.role === 'buyer') saya.value = (await get('/donasi/permintaan/saya')).data;
});
onMounted(jalankan);

function buka(d) {
  if (!auth.masuk) return router.push({ path: '/login', query: { kembali: '/peduli' } });
  if (auth.role !== 'buyer') return;
  terbuka.value = terbuka.value === d.id ? null : d.id;
  Object.assign(form, { jumlah_diminta: '', nama_komunitas: '', no_telepon: auth.pengguna.no_telepon || '', alasan: '' });
  aksi.pesan.value = ''; aksi.galat.value = '';
}
async function kirim(d) {
  const ok = await aksi.jalankan(() => post(`/donasi/${d.id}/permintaan`, form));
  if (ok) { terbuka.value = null; jalankan(); }
}
</script>

<template>
  <section class="page-head">
    <div class="wadah">
      <h1>Panen Peduli</h1>
      <p>Donasi hasil pertanian dari petani untuk komunitas, panti, dan mereka yang membutuhkan. Gratis, tanpa biaya.</p>
    </div>
  </section>
  <div class="wadah halaman" style="padding-top: 8px">
    <Alert v-if="error">{{ error }}</Alert>
    <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }}</Alert>
    <div v-if="auth.masuk && auth.role !== 'buyer'" class="alert alert-info">Untuk mengajukan permintaan, gunakan akun pembeli.</div>

    <p v-if="memuat" class="muted">Memuat...</p>
    <Kosong v-else-if="!donasi.length">Belum ada donasi yang tersedia saat ini.</Kosong>
    <div v-else class="grid-2">
      <div v-for="d in donasi" :key="d.id" class="card">
        <h3>{{ d.nama_produk }}</h3>
        <p class="muted">{{ d.petani }} · {{ d.kota_petani }}</p>
        <p><strong>{{ angka(d.jumlah) }} {{ d.satuan }}</strong> tersedia<span v-if="d.batas_waktu"> · sampai {{ tanggal(d.batas_waktu) }}</span></p>
        <p v-if="d.deskripsi">{{ d.deskripsi }}</p>
        <p class="muted">📍 Ambil di: {{ d.lokasi_ambil || '-' }}</p>
        <button v-if="auth.role !== 'farmer' && auth.role !== 'admin'" class="btn btn-sm" @click="buka(d)">{{ terbuka === d.id ? 'Tutup' : 'Ajukan Permintaan' }}</button>

        <div v-if="terbuka === d.id" style="margin-top: 14px">
          <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
          <div class="field"><label>Jumlah yang dibutuhkan ({{ d.satuan }})</label><input v-model="form.jumlah_diminta" type="number" min="0" step="any" class="input" /></div>
          <div class="field"><label>Nama komunitas / lembaga (jika ada)</label><input v-model="form.nama_komunitas" class="input" /></div>
          <div class="field"><label>Nomor telepon</label><input v-model="form.no_telepon" class="input" /></div>
          <div class="field"><label>Untuk keperluan apa?</label><textarea v-model="form.alasan" class="input" /></div>
          <button class="btn" :disabled="aksi.sibuk.value" @click="kirim(d)">Kirim Permintaan</button>
        </div>
      </div>
    </div>

    <template v-if="saya.length">
      <h2 style="margin-top: 36px">Permintaan Saya</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Donasi</th><th>Jumlah</th><th>Status</th><th>Ambil di</th></tr></thead>
        <tbody><tr v-for="s in saya" :key="s.id">
          <td>{{ s.nama_produk }}<br /><span class="muted">{{ s.petani }}</span></td>
          <td>{{ angka(s.jumlah_diminta) }} {{ s.satuan }}</td>
          <td><StatusBadge :status="s.status" /></td>
          <td>{{ s.status === 'disetujui' ? `${s.lokasi_ambil || '-'} (${s.kontak_petani || 'kontak petani'})` : '-' }}</td>
        </tr></tbody>
      </table></div>
    </template>
  </div>
</template>
