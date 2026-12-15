<script setup>
import { reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { post } from '../services/api';
import { useAuth } from '../stores/auth';
import { useKeranjang } from '../stores/keranjang';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah } from '../utils/format';

const router = useRouter();
const auth = useAuth();
const keranjang = useKeranjang();
const aksi = useAksi();
const f = reactive({ nama_penerima: auth.pengguna.nama, no_telepon: auth.pengguna.no_telepon || '', alamat: auth.pengguna.alamat || '', catatan: '' });
const metode = reactive({});

const { memuat, error, jalankan } = useMuat(async () => {
  await keranjang.muat();
  for (const i of keranjang.items) if (!metode[i.petani_id]) metode[i.petani_id] = 'ambil_langsung';
});
onMounted(jalankan);

const grup = computed(() => {
  const m = new Map();
  for (const i of keranjang.items) {
    if (!m.has(i.petani_id)) m.set(i.petani_id, { id: i.petani_id, petani: i.petani, items: [], sub: 0 });
    const g = m.get(i.petani_id); g.items.push(i); g.sub += i.subtotal;
  }
  return [...m.values()];
});
const perluAlamat = computed(() => Object.values(metode).includes('antar_petani'));

async function buat() {
  const hasil = await aksi.jalankan(() => post('/pesanan/checkout', { ...f, metode: { ...metode } }));
  if (hasil) { await keranjang.muat(); router.push(`/pesanan/${hasil.transaksi_id}`); }
}
</script>

<template>
  <div class="wadah halaman">
    <h1>Pemesanan</h1>
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <Kosong v-else-if="!keranjang.items.length">Keranjang kosong. <RouterLink to="/marketplace">Belanja dulu</RouterLink></Kosong>
    <div v-else class="grid-2" style="align-items: start">
      <div class="stack">
        <div v-for="g in grup" :key="g.id" class="card">
          <h3>🌾 {{ g.petani }}</h3>
          <p v-for="i in g.items" :key="i.produk_id" class="row-between" style="margin: 4px 0"><span>{{ i.nama }} × {{ i.jumlah }} {{ i.satuan }}</span><span>{{ rupiah(i.subtotal) }}</span></p>
          <div class="field" style="margin-top: 12px"><label>Cara menerima pesanan dari petani ini</label>
            <select v-model="metode[g.id]" class="input"><option value="ambil_langsung">Ambil langsung di lokasi petani</option><option value="antar_petani">Diantar oleh petani</option></select></div>
          <strong>Subtotal: {{ rupiah(g.sub) }}</strong>
        </div>
      </div>

      <div class="card">
        <h3>Data Penerima</h3>
        <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
        <div class="field"><label>Nama penerima</label><input v-model="f.nama_penerima" class="input" /></div>
        <div class="field"><label>Nomor telepon</label><input v-model="f.no_telepon" class="input" /></div>
        <div v-if="perluAlamat" class="field"><label>Alamat pengantaran</label><textarea v-model="f.alamat" class="input" /></div>
        <div class="field"><label>Catatan untuk petani (opsional)</label><textarea v-model="f.catatan" class="input" /></div>
        <p class="hint">Ongkos kirim disepakati langsung dengan petani. Pembayaran lewat transfer bank dan diverifikasi admin.</p>
        <div class="row-between" style="margin: 12px 0"><strong>Total</strong><span class="harga" style="font-size: 1.4rem">{{ rupiah(keranjang.total) }}</span></div>
        <button class="btn btn-block" :disabled="aksi.sibuk.value" @click="buat">{{ aksi.sibuk.value ? 'Memproses...' : 'Buat Pesanan' }}</button>
      </div>
    </div>
  </div>
</template>
