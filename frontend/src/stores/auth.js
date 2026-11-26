import { defineStore } from 'pinia';
import { get, post } from '../services/api';

const bacaPengguna = () => { try { return JSON.parse(localStorage.getItem('panenin_pengguna')); } catch { return null; } };

export const useAuth = defineStore('auth', {
  state: () => ({ token: localStorage.getItem('panenin_token'), pengguna: bacaPengguna() }),
  getters: {
    masuk: (s) => !!s.token && !!s.pengguna,
    role: (s) => s.pengguna?.role,
    beranda() {
      return { buyer: '/akun', farmer: '/toko', admin: '/admin' }[this.role] || '/';
    }
  },
  actions: {
    simpan(data) {
      this.token = data.token;
      this.pengguna = data.pengguna;
      localStorage.setItem('panenin_token', data.token);
      localStorage.setItem('panenin_pengguna', JSON.stringify(data.pengguna));
    },
    perbaruiPengguna(p) {
      this.pengguna = p;
      localStorage.setItem('panenin_pengguna', JSON.stringify(p));
    },
    async login(email, password) { this.simpan(await post('/auth/login', { email, password })); },
    async daftar(payload) { this.simpan(await post('/auth/registrasi', payload)); },
    async muatSaya() {
      if (!this.token) return;
      try { this.perbaruiPengguna((await get('/auth/saya')).pengguna); } catch { /* sesi ditangani listener */ }
    },
    keluar() {
      this.token = null;
      this.pengguna = null;
      localStorage.removeItem('panenin_token');
      localStorage.removeItem('panenin_pengguna');
    }
  }
});
