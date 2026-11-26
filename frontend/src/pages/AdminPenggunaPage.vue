<script setup>
import { ref, onMounted } from 'vue';
import { get, patch } from '../services/api';
import { useMuat, useAksi } from '../composables/useAsync';
import { tanggal } from '../utils/format';

const data = ref([]);
const role = ref('');
const cari = ref('');
const aksi = useAksi();
const NAMA_ROLE = { buyer: 'Pembeli', farmer: 'Petani', admin: 'Admin' };
const { memuat, error, jalankan } = useMuat(async () => { data.value = (await get('/admin/pengguna', { role: role.value, cari: cari.value })).data; });
onMounted(jalankan);
const ubah = (u) => aksi.jalankan(() => patch(`/admin/pengguna/${u.id}/aktif`, { aktif: !u.aktif })).then((ok) => ok && jalankan());
</script>

<template>
  <h1>Manajemen Pengguna</h1>
  <div class="row" style="margin-bottom: 16px">
    <input v-model="cari" class="input" placeholder="Cari nama atau email" style="max-width: 260px" @keyup.enter="jalankan" />
    <select v-model="role" class="input" style="max-width: 160px" @change="jalankan"><option value="">Semua role</option><option value="buyer">Pembeli</option><option value="farmer">Petani</option><option value="admin">Admin</option></select>
    <button class="btn" @click="jalankan">Cari</button>
  </div>
  <Alert v-if="error">{{ error }}</Alert>
  <Alert v-if="aksi.galat.value">{{ aksi.galat.value }}</Alert>
  <p v-if="memuat" class="muted">Memuat...</p>
  <Kosong v-else-if="!data.length">Tidak ada pengguna.</Kosong>
  <div v-else class="table-wrap"><table>
    <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Kota</th><th>Bergabung</th><th>Status</th><th></th></tr></thead>
    <tbody><tr v-for="u in data" :key="u.id">
      <td>{{ u.nama }}<br /><span v-if="u.nama_bisnis" class="muted">{{ u.nama_bisnis }}</span></td><td>{{ u.email }}</td><td>{{ NAMA_ROLE[u.role] }}</td><td>{{ u.kota || '-' }}</td><td>{{ tanggal(u.dibuat_pada) }}</td>
      <td><span class="badge" :class="u.aktif ? 'badge-hijau' : 'badge-merah'">{{ u.aktif ? 'Aktif' : 'Nonaktif' }}</span></td>
      <td><button v-if="u.role !== 'admin'" class="btn btn-sm" :class="u.aktif ? 'btn-danger' : 'btn-outline'" :disabled="aksi.sibuk.value" @click="ubah(u)">{{ u.aktif ? 'Nonaktifkan' : 'Aktifkan' }}</button></td>
    </tr></tbody>
  </table></div>
</template>
