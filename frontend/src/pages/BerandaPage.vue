<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah } from '../utils/format';

const router = useRouter();
const kategori = ref([]);
const terbaru = ref([]);
const surplus = ref([]);
const cari = ref('');

const { memuat, error, jalankan } = useMuat(async () => {
  const [k, t, s] = await Promise.all([get('/kategori'), get('/produk', { per: 8 }), get('/produk', { surplus: 1, per: 4 })]);
  kategori.value = k.data; terbaru.value = t.data; surplus.value = s.data;
});
onMounted(jalankan);

const papan = computed(() => (surplus.value.length ? surplus.value : terbaru.value).slice(0, 3));
const hemat = (p) => (p.is_surplus ? Math.round((1 - p.harga_efektif / p.harga) * 100) : 0);
const telusuri = (q) => router.push({ path: '/marketplace', query: q ? { cari: q } : {} });
</script>

<template>
  <section class="hero">
    <div class="wadah hero-isi">
      <div class="hero-teks">
        <h1>Hasil panen segar, langsung dari tangan petani.</h1>
        <p>Beli sayur, buah, beras, dan rempah tanpa perantara. Petani dapat harga lebih layak, Anda dapat barang lebih segar.</p>
        <form class="cari" role="search" @submit.prevent="telusuri(cari)">
          <input v-model="cari" type="search" placeholder="Cari tomat, beras, cabai..." aria-label="Cari produk" />
          <button class="btn btn-mangga" type="submit">Cari</button>
        </form>
        <div class="chip-row">
          <RouterLink v-for="k in kategori.slice(0, 5)" :key="k.id" :to="`/marketplace?kategori=${k.slug}`" class="chip">{{ k.ikon }} {{ k.nama }}</RouterLink>
        </div>
      </div>

      <div v-if="papan.length" class="papan-wrap" aria-label="Harga hari ini">
        <RouterLink v-for="(p, i) in papan" :key="p.id" :to="`/produk/${p.id}`" class="papan" :class="`p${i}`">
          <div class="papan-foto"><img v-if="p.foto_url" :src="p.foto_url" :alt="p.nama" /><span v-else>🥬</span></div>
          <div>
            <strong>{{ p.nama }}</strong>
            <small>{{ p.petani }}</small>
            <b>{{ rupiah(p.harga_efektif) }}<i>/{{ p.satuan }}</i></b>
          </div>
          <span v-if="hemat(p) > 0" class="papan-hemat">−{{ hemat(p) }}%</span>
        </RouterLink>
      </div>
    </div>
    <svg class="gelombang" viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 Q150 0 300 35 T600 35 T900 35 T1200 30 V70 H0Z" fill="#fff"/><path d="M0 52 Q200 20 400 50 T800 48 T1200 44 V70 H0Z" fill="#fff" opacity=".6"/></svg>
  </section>

  <div class="wadah halaman" style="padding-top: 8px">
    <Alert v-if="error">{{ error }}</Alert>

    <section v-if="kategori.length" class="bagian">
      <h2>Belanja per kategori</h2>
      <div class="ubin-row">
        <RouterLink v-for="k in kategori" :key="k.id" :to="`/marketplace?kategori=${k.slug}`" class="ubin">
          <span class="ubin-ikon">{{ k.ikon }}</span><strong>{{ k.nama }}</strong><small>{{ k.jumlah_produk }} produk</small>
        </RouterLink>
      </div>
    </section>

    <section v-if="surplus.length" class="bagian surplus">
      <div class="row-between"><div><h2>Panen berlebih, harga lebih ringan</h2><p class="muted" style="margin: 0 0 16px">Masih segar. Petani menurunkan harga agar cepat terserap.</p></div><RouterLink to="/surplus" class="btn btn-outline btn-sm">Lihat semua</RouterLink></div>
      <div class="grid"><ProdukCard v-for="p in surplus" :key="p.id" :p="p" /></div>
    </section>

    <section class="bagian">
      <div class="row-between"><h2>Baru dipanen</h2><RouterLink to="/marketplace" class="btn btn-outline btn-sm">Lihat semua</RouterLink></div>
      <p v-if="memuat" class="muted">Memuat produk...</p>
      <Kosong v-else-if="!terbaru.length">Belum ada produk. Petani sedang mempersiapkan hasil panennya.</Kosong>
      <div v-else class="grid"><ProdukCard v-for="p in terbaru" :key="p.id" :p="p" /></div>
    </section>

    <section class="bagian">
      <h2>Cara belanja di PANENIN</h2>
      <ol class="langkah">
        <li><b>1</b><div><strong>Pilih hasil panen</strong><p>Cari produk, bandingkan harga, dan masukkan ke keranjang. Boleh dari beberapa petani sekaligus.</p></div></li>
        <li><b>2</b><div><strong>Transfer dan kirim bukti</strong><p>Satu kali transfer untuk semua pesanan. Admin memeriksa bukti Anda.</p></div></li>
        <li><b>3</b><div><strong>Terima dari petani</strong><p>Petani mengantar ke alamat Anda, atau Anda ambil langsung di kebun.</p></div></li>
      </ol>
    </section>

    <section class="ajak">
      <div class="ajak-a"><h3>Punya hasil panen untuk dijual?</h3><p>Daftar, verifikasi, lalu atur harga dan stok sendiri. Tanpa perantara.</p><RouterLink to="/daftar" class="btn btn-mangga">Mulai berjualan</RouterLink></div>
      <div class="ajak-b"><h3>Panen Peduli</h3><p>Hasil tani yang masih layak bisa disalurkan gratis kepada komunitas yang membutuhkan.</p><RouterLink to="/peduli" class="btn">Lihat donasi</RouterLink></div>
    </section>
  </div>
</template>

<style scoped>
.hero { background: var(--daun); color: #fff; position: relative; overflow: hidden; padding: 56px 0 90px; }
.hero::before { content: ''; position: absolute; width: 560px; height: 560px; border-radius: 50%; border: 60px solid rgba(255,255,255,.04); right: -180px; top: -200px; }
.hero-isi { position: relative; display: grid; grid-template-columns: 1.15fr .85fr; gap: 40px; align-items: center; }
.hero-teks > * { animation: naik .6s both; }
.hero-teks > :nth-child(2) { animation-delay: .08s; } .hero-teks > :nth-child(3) { animation-delay: .16s; } .hero-teks > :nth-child(4) { animation-delay: .24s; }
@keyframes naik { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.hero h1 { color: #fff; font-size: clamp(2rem, 5.4vw, 3.4rem); max-width: 14em; margin-bottom: 14px; }
.hero p { color: #cfe5d6; font-size: 1.1rem; max-width: 33em; margin: 0 0 24px; }
.cari { display: flex; gap: 8px; background: #fff; border-radius: 999px; padding: 7px 7px 7px 22px; max-width: 540px; box-shadow: 0 20px 40px -20px rgba(0,0,0,.5); }
.cari input { flex: 1; min-width: 0; border: none; outline: none; font: 500 1.02rem var(--font); background: transparent; color: var(--tinta); }
.cari .btn { min-height: 44px; }
.chip-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.chip { background: rgba(255,255,255,.12); color: #fff; padding: 7px 15px; border-radius: 999px; font-weight: 600; font-size: .92rem; border: 1px solid rgba(255,255,255,.18); }
.chip:hover { background: rgba(255,255,255,.22); text-decoration: none; }

.papan-wrap { position: relative; display: flex; flex-direction: column; gap: 14px; padding: 10px 0 10px 28px; }
.papan { position: relative; display: flex; gap: 14px; align-items: center; background: #fff; color: var(--tinta); border-radius: 20px; padding: 12px 18px 12px 12px; box-shadow: 0 24px 40px -22px rgba(0,0,0,.6); }
.papan:hover { text-decoration: none; }
.papan.p0 { transform: rotate(-2.5deg); } .papan.p1 { transform: rotate(1.8deg) translateX(34px); } .papan.p2 { transform: rotate(-1deg) translateX(8px); }
.papan-foto { width: 64px; height: 64px; border-radius: 14px; overflow: hidden; background: var(--lumut); display: grid; place-items: center; font-size: 1.8rem; flex: none; }
.papan-foto img { width: 100%; height: 100%; object-fit: cover; }
.papan strong { display: block; font-family: var(--font-display); line-height: 1.2; color: var(--daun); }
.papan small { display: block; color: var(--abu); }
.papan b { font: 800 1.15rem var(--font-display); color: var(--hijau); }
.papan i { font: 600 .75rem var(--font); color: var(--abu); }
.papan-hemat { position: absolute; top: -10px; right: 14px; background: var(--tomat); color: #fff; font-weight: 800; font-size: .82rem; padding: 3px 11px; border-radius: 999px; }
.gelombang { position: absolute; left: 0; bottom: -1px; width: 100%; height: 56px; }

.bagian { margin-top: 44px; }
.ubin-row { display: flex; gap: 14px; overflow-x: auto; padding: 4px 2px 14px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; }
.ubin { flex: 0 0 132px; scroll-snap-align: start; background: var(--lumut); border-radius: 22px; padding: 16px 14px; display: flex; flex-direction: column; gap: 2px; color: var(--tinta); transition: background .15s; }
.ubin:hover { background: #d3e6d7; text-decoration: none; }
.ubin-ikon { font-size: 2.2rem; line-height: 1.1; margin-bottom: 8px; }
.ubin small { color: var(--abu); }
.surplus { background: var(--krem); border-radius: 28px; padding: 28px 24px; background-image: radial-gradient(rgba(39,122,75,.12) 1.2px, transparent 1.2px); background-size: 18px 18px; }
.langkah { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; counter-reset: x; }
.langkah li { display: flex; gap: 14px; align-items: flex-start; }
.langkah b { flex: none; width: 42px; height: 42px; border-radius: 50%; background: var(--daun); color: #fff; display: grid; place-items: center; font: 800 1.1rem var(--font-display); }
.langkah p { margin: 2px 0 0; color: var(--abu); font-size: .96rem; }
.ajak { margin-top: 52px; display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; }
.ajak > div { border-radius: 28px; padding: 32px 28px; }
.ajak p { max-width: 30em; }
.ajak-a { background: var(--daun); color: #fff; } .ajak-a h3 { color: #fff; font-size: 1.5rem; } .ajak-a p { color: #cfe5d6; }
.ajak-b { background: var(--mangga); } .ajak-b h3 { color: var(--tinta); font-size: 1.5rem; }
.ajak-b .btn { background: var(--tinta); border-color: var(--tinta); box-shadow: 0 3px 0 #000; }

@media (max-width: 900px) {
  .hero { padding: 36px 0 76px; }
  .hero-isi { grid-template-columns: 1fr; gap: 28px; }
  .papan-wrap { padding: 4px 6px; }
  .papan.p1 { transform: rotate(1.5deg); } .papan.p2 { transform: rotate(-1deg); }
  .ajak { grid-template-columns: 1fr; }
}
@media (max-width: 520px) {
  .cari { padding-left: 16px; }
  .surplus { padding: 20px 14px; border-radius: 22px; }
  .papan.p2 { display: none; }
}
</style>
