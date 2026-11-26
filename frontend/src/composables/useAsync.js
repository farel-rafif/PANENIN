import { ref } from 'vue';

// Memuat data halaman: memuat, error, dan fungsi jalankan
export function useMuat(fn) {
  const memuat = ref(true);
  const error = ref('');
  async function jalankan(...args) {
    memuat.value = true;
    error.value = '';
    try { await fn(...args); } catch (e) { error.value = e.message; } finally { memuat.value = false; }
  }
  return { memuat, error, jalankan };
}

// Menjalankan aksi tombol: sibuk, pesan sukses, pesan gagal
export function useAksi() {
  const sibuk = ref(false);
  const pesan = ref('');
  const galat = ref('');
  async function jalankan(fn, sukses = '') {
    sibuk.value = true; pesan.value = ''; galat.value = '';
    try {
      const hasil = await fn();
      pesan.value = sukses || hasil?.pesan || '';
      return hasil ?? true;
    } catch (e) {
      galat.value = e.message;
      return false;
    } finally {
      sibuk.value = false;
    }
  }
  return { sibuk, pesan, galat, jalankan };
}
