<script setup>
import { proyek, anggota } from '../data/tim';

const WARNA = ['#277A4B', '#14452B', '#B9770E', '#1b4f7a', '#7a3b6b'];
const inisial = (nama) => nama.split(' ').filter(Boolean).slice(0, 2).map((k) => k[0].toUpperCase()).join('');
</script>

<template>
  <section class="page-head">
    <div class="wadah">
      <h1>Profil Tim</h1>
      <p>{{ proyek.kelompok }} · Kelas {{ proyek.kelas }} · Proyek Akhir {{ proyek.mataKuliah }}</p>
    </div>
  </section>

  <div class="wadah halaman" style="padding-top: 8px">
    <section class="grid-2" style="margin-bottom: 32px">
      <div class="card">
        <h2>Tentang proyek</h2>
        <p><strong>{{ proyek.nama }}</strong> — {{ proyek.tagline }}</p>
        <p class="muted" style="margin: 0">
          Pasar daring pertanian yang mempertemukan petani langsung dengan pembeli, dilengkapi penjualan hasil panen
          berlebih (Panen Surplus) dan donasi hasil pertanian (Panen Peduli).
        </p>
        <dl class="info">
          <dt>Mata kuliah</dt><dd>{{ proyek.mataKuliah }}</dd>
          <dt>Dosen</dt><dd>{{ proyek.dosen }}</dd>
          <dt>Program studi</dt><dd>{{ proyek.prodi }}</dd>
          <dt>Fakultas</dt><dd>{{ proyek.fakultas }}</dd>
          <dt>Perguruan tinggi</dt><dd>{{ proyek.kampus }}</dd>
        </dl>
      </div>

      <div class="card card-krem">
        <h2>Tiga pilar proyek</h2>
        <div class="stack" style="gap: 10px">
          <div><strong>Teknologi.</strong> REST API Express, basis data PostgreSQL, autentikasi JWT dengan kata sandi ter-hash, dan pembatasan akses per peran di sisi server.</div>
          <div><strong>Bisnis.</strong> Petani menjual langsung tanpa perantara. Sumber pendapatan yang direncanakan (komisi, promosi, paket premium) belum diterapkan pada versi ini.</div>
          <div><strong>Sosial.</strong> Panen Surplus mengurangi hasil panen terbuang dan Panen Peduli menyalurkan donasi. Angkanya dapat dilihat di halaman <RouterLink to="/dampak">Dampak Sosial</RouterLink>.</div>
        </div>
      </div>
    </section>

    <h2>Anggota tim</h2>
    <div class="grid anggota">
      <article v-for="(a, i) in anggota" :key="a.nim" class="card kartu">
        <img v-if="a.foto" :src="a.foto" :alt="`Foto ${a.nama}`" class="avatar" />
        <div v-else class="avatar" :style="{ background: WARNA[i % WARNA.length] }" role="img" :aria-label="`Avatar ${a.nama}`">{{ inisial(a.nama) }}</div>
        <h3>{{ a.nama }}</h3>
        <p class="muted" style="margin: 0">NIM {{ a.nim }}</p>
        <p v-if="a.peran" style="margin: 6px 0 0"><span class="badge badge-hijau">{{ a.peran }}</span></p>
        <p v-if="a.github" style="margin: 6px 0 0"><a :href="`https://github.com/${a.github}`" target="_blank" rel="noopener">github.com/{{ a.github }}</a></p>
        <div class="kontribusi">
          <strong>Kontribusi</strong>
          <ul v-if="a.kontribusi.length"><li v-for="k in a.kontribusi" :key="k">{{ k }}</li></ul>
          <p v-else class="muted" style="margin: 4px 0 0">Belum diisi.</p>
        </div>
      </article>
    </div>

    <section class="card" style="margin-top: 32px">
      <h2>Transparansi penggunaan AI</h2>
      <p style="margin: 0">
        Proyek ini dikembangkan dengan bantuan asisten AI (Claude, Anthropic, Gemini, Chatgpt) untuk perancangan, penyempurnaan ide, penulisan kode, problem solving, perbaikan bug dan dokumentasi.
        Seluruh anggota bertanggung jawab memeriksa dan menguji hasilnya. Rincian ada di berkas README.md dan laporan akhir.
      </p>
    </section>
  </div>
</template>

<style scoped>
.info { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 16px 0 0; }
.info dt { color: var(--abu); font-size: .92rem; }
.info dd { margin: 0; font-weight: 600; }
.anggota { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.kartu { text-align: center; display: flex; flex-direction: column; align-items: center; }
.kartu h3 { margin: 12px 0 2px; }
.avatar { width: 96px; height: 96px; border-radius: 30px; object-fit: cover; display: grid; place-items: center; color: #fff; font: 800 2rem var(--font-display); box-shadow: var(--bayang); }
.kontribusi { margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--garis); width: 100%; text-align: left; font-size: .95rem; }
.kontribusi ul { margin: 6px 0 0; padding-left: 18px; }
@media (max-width: 640px) { .anggota { grid-template-columns: 1fr; } }
</style>
