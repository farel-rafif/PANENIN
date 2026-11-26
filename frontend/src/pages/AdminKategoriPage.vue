<script setup>
import { ref, reactive, onMounted } from 'vue';
import { get, post, put, del } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';

const data = ref([]);
const f = reactive({ id: null, nama: '', ikon: '' });
const aksi = useAksi();
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/kategori')).data; });
onMounted(jalankan);

const reset = () => Object.assign(f, { id: null, nama: '', ikon: '' });
const edit = (k) => Object.assign(f, { id: k.id, nama: k.nama, ikon: k.ikon || '' });
async function simpan() {
  const ok = await aksi.jalankan(() => (f.id ? put(`/kategori/${f.id}`, f) : post('/kategori', f)));
  if (ok) { reset(); jalankan(); }
}
async function hapus(k) {
  if (!confirm(`Hapus kategori ${k.nama}?`)) return;
  const ok = await aksi.jalankan(() => del(`/kategori/${k.id}`));
  if (ok) jalankan();
}
</script>

<template>
  <h1>Kategori Produk</h1>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }}</Alert>
  <div class="card row" style="margin-bottom: 20px; align-items: flex-end">
    <div class="field" style="margin: 0; flex: 1 1 180px"><label>Nama kategori</label><input v-model="f.nama" class="input" /></div>
    <div class="field" style="margin: 0; width: 110px"><label>Ikon</label><input v-model="f.ikon" class="input" placeholder="🥬" /></div>
    <button class="btn" :disabled="aksi.sibuk.value" @click="simpan">{{ f.id ? 'Simpan Perubahan' : 'Tambah' }}</button>
    <button v-if="f.id" class="btn btn-outline" @click="reset">Batal</button>
  </div>
  <p v-if="memuat" class="muted">Memuat...</p>
  <div v-else class="table-wrap"><table>
    <thead><tr><th>Ikon</th><th>Nama</th><th>Produk aktif</th><th></th></tr></thead>
    <tbody><tr v-for="k in data" :key="k.id"><td>{{ k.ikon }}</td><td>{{ k.nama }}</td><td>{{ k.jumlah_produk }}</td>
      <td class="row"><button class="btn btn-outline btn-sm" @click="edit(k)">Ubah</button><button class="btn btn-danger btn-sm" @click="hapus(k)">Hapus</button></td></tr></tbody>
  </table></div>
</template>
