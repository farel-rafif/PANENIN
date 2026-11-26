<script setup>
import { ref, onMounted } from 'vue';
import { get } from '../services/api';
import { useMuat } from '../composables/useAsync';
import { rupiah, tanggal } from '../utils/format';

const data = ref([]);
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/pesanan')).data; });
onMounted(jalankan);
</script>

<template>
  <div class="wadah halaman">
    <h1>Riwayat Pesanan</h1>
    <Alert v-if="error">{{ error }}</Alert>
    <p v-if="memuat" class="muted">Memuat...</p>
    <Kosong v-else-if="!data.length">Anda belum pernah memesan. <RouterLink to="/marketplace">Mulai belanja</RouterLink></Kosong>
    <div v-else class="stack">
      <RouterLink v-for="t in data" :key="t.id" :to="`/pesanan/${t.id}`" class="card" style="color: inherit">
        <div class="row-between"><strong>{{ t.kode }}</strong><StatusBadge :status="t.status_pembayaran" /></div>
        <p class="muted" style="margin: 4px 0">{{ tanggal(t.dibuat_pada, true) }} · {{ rupiah(t.total) }}</p>
        <div class="row" style="gap: 8px"><span v-for="ps in t.pesanan" :key="ps.id" class="muted">🌾 {{ ps.petani }} <StatusBadge :status="ps.status" /></span></div>
      </RouterLink>
    </div>
  </div>
</template>
