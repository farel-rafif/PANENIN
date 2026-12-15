<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah, angka, tanggal } from '../utils/format';

const d = ref(null);
const { memuat, error, jalankan } = useMuat(async () => { d.value = await get('/dampak'); });
onMounted(jalankan);

const daftarVolume = (baris) => baris.map((b) => `${angka(b.total)} ${b.satuan}`).join(', ') || '0';
</script>

<template>
  <section class="page-head">
    <div class="wadah">
      <h1>Dampak Sosial</h1>
      <p>Indikator yang dihitung langsung dari data di sistem, bukan target atau perkiraan.</p>
    </div>
  </section>

  <div class="wadah halaman" style="padding-top: 8px">
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <template v-else-if="d">
      <div class="grid" style="margin-bottom: 28px">
        <div class="stat"><b>{{ d.petani_terverifikasi }}</b>Petani terverifikasi</div>
        <div class="stat"><b>{{ d.penjualan_langsung.pesanan_selesai }}</b>Pesanan selesai, langsung dari petani ke pembeli</div>
        <div class="stat"><b>{{ rupiah(d.penjualan_langsung.nilai) }}</b>Nilai penjualan yang diterima petani ({{ d.penjualan_langsung.petani_terbayar }} petani)</div>
        <div class="stat"><b>{{ daftarVolume(d.surplus_terjual) }}</b>Hasil panen surplus yang terjual</div>
        <div class="stat"><b>{{ daftarVolume(d.donasi.tersalurkan) }}</b>Donasi tersalurkan</div>
        <div class="stat"><b>{{ d.donasi.permintaan_selesai }} dari {{ d.donasi.permintaan_total }}</b>Permintaan donasi terpenuhi ({{ d.donasi.penerima }} penerima)</div>
      </div>

      <div class="card card-krem">
        <h2>Cara membaca angka ini</h2>
        <ul style="margin: 0; padding-left: 20px">
          <li><strong>Sumber:</strong> dihitung otomatis dari basis data saat halaman dibuka ({{ tanggal(d.dihitung_pada, true) }}).</li>
          <li><strong>Surplus terjual:</strong> jumlah hasil panen dengan harga surplus pada pesanan yang pembayarannya sudah terverifikasi. Ini ukuran hasil panen yang berhasil terserap pasar, bukan perkiraan makanan yang terselamatkan.</li>
          <li><strong>Donasi tersalurkan:</strong> hanya permintaan yang sudah ditandai "sudah diambil" oleh petani.</li>
          <li><strong>Data simulasi:</strong> akun dan produk bertanda "Data simulasi" dibuat untuk demonstrasi dan ikut terhitung. Angka ini belum mewakili penggunaan nyata di masyarakat.</li>
        </ul>
      </div>
    </template>
  </div>
</template>
