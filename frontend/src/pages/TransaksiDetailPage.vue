<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import { get, post, patch, ambilGambarPrivat } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { rupiah, angka, tanggal, METODE } from '../utils/format';

const route = useRoute();
const t = ref(null);
const pesanan = ref([]);
const rek = ref(null);
const buktiUrl = ref('');
const bukti = reactive({ id: null, nama_pengirim: '' });
const ulas = reactive({});
const aksi = useAksi();

const { memuat, error, jalankan } = useMuat(async () => {
  const d = await get(`/pesanan/transaksi/${route.params.id}`);
  t.value = d.data; pesanan.value = d.pesanan;
  if (['menunggu_pembayaran', 'ditolak'].includes(d.data.status_pembayaran) && !rek.value) rek.value = await get('/pembayaran/rekening');
  if (d.data.bukti_id) buktiUrl.value = await ambilGambarPrivat(d.data.bukti_id).catch(() => '');
});
onMounted(jalankan);
onBeforeUnmount(() => buktiUrl.value && URL.revokeObjectURL(buktiUrl.value));

async function kirimBukti() {
  const ok = await aksi.jalankan(() => post(`/pembayaran/transaksi/${t.value.id}/bukti`, { bukti_id: bukti.id, nama_pengirim: bukti.nama_pengirim }));
  if (ok) { bukti.id = null; jalankan(); }
}
async function batal() {
  if (!confirm('Batalkan transaksi ini? Stok akan dikembalikan.')) return;
  const ok = await aksi.jalankan(() => post(`/pesanan/transaksi/${t.value.id}/batal`));
  if (ok) jalankan();
}
async function diterima(ps) {
  const ok = await aksi.jalankan(() => patch(`/pesanan/${ps.id}/status`, { status: 'selesai' }));
  if (ok) jalankan();
}
async function kirimUlasan(ps, item) {
  const kunci = `${ps.id}-${item.produk_id}`;
  const u = ulas[kunci] || { rating: 5, komentar: '' };
  const ok = await aksi.jalankan(() => post('/ulasan', { pesanan_id: ps.id, produk_id: item.produk_id, rating: u.rating, komentar: u.komentar }));
  if (ok) jalankan();
}
const form = (ps, item) => (ulas[`${ps.id}-${item.produk_id}`] ||= { rating: 5, komentar: '' });
</script>

<template>
  <div class="wadah halaman">
    <RouterLink to="/pesanan">← Riwayat pesanan</RouterLink>
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <template v-else-if="t">
      <div class="row-between" style="margin: 12px 0">
        <h1 style="margin: 0">Pesanan {{ t.kode }}</h1>
        <StatusBadge :status="t.status_pembayaran" />
      </div>
      <p class="muted">Dibuat {{ tanggal(t.dibuat_pada, true) }} · Total <strong>{{ rupiah(t.total) }}</strong></p>

      <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
      <Alert v-if="aksi.pesan.value" tipe="ok">{{ aksi.pesan.value }}</Alert>

      <div class="card" style="margin-bottom: 20px">
        <h2>Pembayaran</h2>
        <template v-if="['menunggu_pembayaran', 'ditolak'].includes(t.status_pembayaran)">
          <Alert v-if="t.status_pembayaran === 'ditolak'">Pembayaran ditolak: {{ t.catatan_admin }}. Silakan kirim ulang bukti yang benar.</Alert>
          <p>Transfer <strong>{{ rupiah(t.total) }}</strong> ke:</p>
          <div class="card card-krem" v-if="rek"><strong>{{ rek.bank }}</strong> · <strong style="font-size: 1.2rem">{{ rek.nomor }}</strong><br />a.n. {{ rek.atas_nama }}</div>
          <p class="muted">Batas pembayaran: {{ tanggal(t.batas_bayar, true) }}. Setelah itu pesanan dibatalkan otomatis.</p>
          <div class="field"><label>Nama pemilik rekening pengirim</label><input v-model="bukti.nama_pengirim" class="input" /></div>
          <div class="field"><label>Foto bukti transfer</label><UploadFoto v-model="bukti.id" tombol="Pilih Foto Bukti Transfer" /></div>
          <div class="row">
            <button class="btn" :disabled="aksi.sibuk.value || !bukti.id" @click="kirimBukti">Kirim Bukti Pembayaran</button>
            <button class="btn btn-danger" :disabled="aksi.sibuk.value" @click="batal">Batalkan Pesanan</button>
          </div>
        </template>
        <template v-else-if="t.status_pembayaran === 'menunggu_verifikasi'">
          <p>Bukti pembayaran sudah dikirim dan sedang diperiksa admin.</p>
        </template>
        <template v-else-if="t.status_pembayaran === 'terverifikasi'">
          <p>✅ Pembayaran terverifikasi. Pesanan Anda sedang diproses petani.</p>
        </template>
        <template v-else><p>Transaksi ini dibatalkan. <span class="muted">{{ t.catatan_admin }}</span></p></template>
        <img v-if="buktiUrl" :src="buktiUrl" alt="Bukti transfer" style="max-width: 220px; border-radius: 10px; margin-top: 10px" />
      </div>

      <h2>Pesanan per Petani</h2>
      <div class="stack">
        <div v-for="ps in pesanan" :key="ps.id" class="card">
          <div class="row-between"><h3 style="margin: 0">🌾 {{ ps.petani }}</h3><StatusBadge :status="ps.status" /></div>
          <p class="muted">{{ METODE[ps.metode] }}</p>
          <div v-for="i in ps.item" :key="i.produk_id" style="padding: 8px 0; border-top: 1px solid var(--garis)">
            <div class="row-between"><span>{{ i.nama }} — {{ angka(i.jumlah) }} {{ i.satuan }} × {{ rupiah(i.harga) }}</span><strong>{{ rupiah(i.subtotal) }}</strong></div>
            <div v-if="ps.status === 'selesai'" style="margin-top: 6px">
              <span v-if="i.sudah_ulas" class="badge badge-hijau">Sudah diulas</span>
              <div v-else class="row">
                <select v-model="form(ps, i).rating" class="input" style="width: 130px"><option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ '⭐'.repeat(n) }}</option></select>
                <input v-model="form(ps, i).komentar" class="input" placeholder="Tulis ulasan singkat" style="flex: 1 1 180px" />
                <button class="btn btn-sm" :disabled="aksi.sibuk.value" @click="kirimUlasan(ps, i)">Kirim Ulasan</button>
              </div>
            </div>
          </div>
          <p style="margin: 10px 0 0"><strong>Subtotal {{ rupiah(ps.subtotal) }}</strong></p>
          <p v-if="ps.metode === 'ambil_langsung' && ps.status_pembayaran === 'terverifikasi'" class="muted">📍 Ambil di: {{ ps.alamat_petani || ps.kota_petani }} · Kontak: {{ ps.kontak_petani || '-' }}</p>
          <p v-if="ps.metode === 'antar_petani'" class="muted">🚚 Dikirim ke: {{ ps.alamat_tujuan }}</p>
          <button v-if="['dikirim', 'siap_diambil'].includes(ps.status)" class="btn btn-sm" :disabled="aksi.sibuk.value" @click="diterima(ps)">Pesanan Sudah Saya Terima</button>
        </div>
      </div>
    </template>
  </div>
</template>
