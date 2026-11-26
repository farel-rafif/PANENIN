import { defineStore } from 'pinia';
import { get, post, put, del } from '../services/api';
import { useAuth } from './auth';

export const useKeranjang = defineStore('keranjang', {
  state: () => ({ items: [], total: 0 }),
  getters: { jumlah: (s) => s.items.length },
  actions: {
    terapkan(d) { this.items = d.items; this.total = d.total; },
    async muat() {
      if (useAuth().role !== 'buyer') { this.items = []; this.total = 0; return; }
      this.terapkan(await get('/keranjang'));
    },
    async tambah(produk_id, jumlah) { const d = await post('/keranjang', { produk_id, jumlah }); this.terapkan(d); return d; },
    async ubah(produkId, jumlah) { this.terapkan(await put(`/keranjang/${produkId}`, { jumlah })); },
    async hapus(produkId) { this.terapkan(await del(`/keranjang/${produkId}`)); },
    reset() { this.items = []; this.total = 0; }
  }
});
