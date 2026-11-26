<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { get, post, put } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';

const route = useRoute();
const router = useRouter();
const id = route.params.id;
const kategori = ref([]);
const fotoAwal = ref('');
const f = reactive({
  foto_id: null, nama: '', kategori_id: '', harga: '', satuan: 'kg', stok: '', deskripsi: '',
  is_surplus: false, harga_surplus: '', min_pembelian: 1, status: 'aktif', lokasi: ''
});
const aksi = useAksi();

const { memuat, error, jalankan } = useMuat(async () => {
  kategori.value = (await get('/kategori')).data;
  if (id) {
    const p = (await get('/produk/saya/daftar')).data.find((x) => String(x.id) === String(id));
    if (!p) throw new Error('Produk tidak ditemukan.');
    Object.assign(f, { ...p, foto_id: null, harga_surplus: p.harga_surplus ?? '' });
    fotoAwal.value = p.foto_url || '';
  }
});
onMounted(jalankan);

async function simpan() {
  const body = { ...f, harga_surplus: f.is_surplus ? f.harga_surplus : null };
  const ok = await aksi.jalankan(() => (id ? put(`/produk/${id}`, body) : post('/produk', body)));
  if (ok) router.push('/toko/produk');
}
</script>

<template>
  <div style="max-width: 640px">
    <h1>{{ id ? 'Ubah Produk' : 'Tambah Produk' }}</h1>
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <div v-else class="card">
      <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
      <div class="field"><label>1. Foto produk</label><UploadFoto v-model="f.foto_id" :publik="true" :awal="fotoAwal" /></div>
      <div class="field"><label>2. Nama hasil panen</label><input v-model="f.nama" class="input" placeholder="Contoh: Tomat Segar" /></div>
      <div class="field"><label>Kategori</label>
        <select v-model="f.kategori_id" class="input"><option value="">Pilih kategori</option><option v-for="k in kategori" :key="k.id" :value="k.id">{{ k.ikon }} {{ k.nama }}</option></select></div>
      <div class="row" style="align-items: flex-start">
        <div class="field" style="flex: 2 1 160px"><label>3. Harga per satuan (Rp)</label><input v-model="f.harga" type="number" min="1" class="input" /></div>
        <div class="field" style="flex: 1 1 110px"><label>Satuan</label>
          <select v-model="f.satuan" class="input"><option v-for="s in ['kg', 'gram', 'ikat', 'buah', 'butir', 'liter', 'karung', 'ton']" :key="s">{{ s }}</option></select></div>
      </div>
      <div class="field"><label>4. Jumlah stok</label><input v-model="f.stok" type="number" min="0" step="any" class="input" /></div>

      <details style="margin-bottom: 16px">
        <summary style="cursor: pointer; font-weight: 600">Pengaturan tambahan (opsional)</summary>
        <div style="margin-top: 12px">
          <div class="field"><label>Deskripsi</label><textarea v-model="f.deskripsi" class="input" /></div>
          <div class="field"><label>Minimal pembelian</label><input v-model="f.min_pembelian" type="number" min="0.01" step="any" class="input" /></div>
          <div class="field"><label>Lokasi produk</label><input v-model="f.lokasi" class="input" placeholder="Kosongkan untuk memakai kota usaha tani" /></div>
        </div>
      </details>

      <div class="card card-krem" style="margin-bottom: 16px">
        <label class="check"><input v-model="f.is_surplus" type="checkbox" /> 🏷️ Jual sebagai Panen Surplus (harga khusus)</label>
        <div v-if="f.is_surplus" class="field" style="margin: 12px 0 0"><label>Harga surplus (Rp)</label><input v-model="f.harga_surplus" type="number" min="1" class="input" /><span class="hint">Harus lebih murah dari harga biasa.</span></div>
      </div>

      <button class="btn btn-block" :disabled="aksi.sibuk.value" @click="simpan">{{ aksi.sibuk.value ? 'Menyimpan...' : '5. Simpan Produk' }}</button>
    </div>
  </div>
</template>
