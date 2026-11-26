<script setup>
import { ref, computed, onMounted } from 'vue';
import { get } from '../services/api';
import { useAuth } from '../stores/auth';
import { useMuat } from '../composables/useAsync';
import { rupiah, tanggal } from '../utils/format';

const auth = useAuth();
const data = ref([]);
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/pesanan')).data; });
onMounted(jalankan);

const perluBayar = computed(() => data.value.filter((t) => ['menunggu_pembayaran', 'ditolak'].includes(t.status_pembayaran)).length);
const berjalan = computed(() => data.value.filter((t) => t.pesanan.some((p) => ['diproses', 'dikirim', 'siap_diambil'].includes(p.status))).length);
</script>

<template>
  <div class="wadah halaman">
    <h1>Halo, {{ auth.pengguna.nama }} 👋</h1>
    <p v-if="auth.pengguna.nama_bisnis" class="muted">Akun bisnis: {{ auth.pengguna.nama_bisnis }}</p>
    <Alert v-if="error">{{ error }}</Alert>

    <div class="grid" style="margin-bottom: 24px">
      <div class="stat"><b>{{ perluBayar }}</b>Menunggu pembayaran</div>
      <div class="stat"><b>{{ berjalan }}</b>Pesanan berjalan</div>
      <div class="stat"><b>{{ data.length }}</b>Total transaksi</div>
    </div>
    <div class="row" style="margin-bottom: 24px">
      <RouterLink to="/marketplace" class="btn">Belanja</RouterLink>
      <RouterLink to="/pesanan" class="btn btn-outline">Riwayat Pesanan</RouterLink>
      <RouterLink to="/profil" class="btn btn-outline">Profil</RouterLink>
      <RouterLink to="/pengaduan" class="btn btn-outline">Pengaduan</RouterLink>
    </div>

    <h2>Pesanan Terbaru</h2>
    <p v-if="memuat" class="muted">Memuat...</p>
    <Kosong v-else-if="!data.length">Belum ada pesanan.</Kosong>
    <div v-else class="stack">
      <RouterLink v-for="t in data.slice(0, 4)" :key="t.id" :to="`/pesanan/${t.id}`" class="card row-between" style="color: inherit">
        <span><strong>{{ t.kode }}</strong><br /><span class="muted">{{ tanggal(t.dibuat_pada) }} · {{ rupiah(t.total) }}</span></span>
        <StatusBadge :status="t.status_pembayaran" />
      </RouterLink>
    </div>
  </div>
</template>
