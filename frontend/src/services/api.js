const BASE = '/api';
const KUNCI_TOKEN = 'panenin_token';

export const ambilToken = () => localStorage.getItem(KUNCI_TOKEN);

export async function api(path, { method = 'GET', body, params } = {}) {
  let url = BASE + path;
  if (params) {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));
    if (q.toString()) url += '?' + q.toString();
  }
  const headers = {};
  const token = ambilToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let isi;
  if (body instanceof FormData) isi = body;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; isi = JSON.stringify(body); }

  let res;
  try {
    res = await fetch(url, { method, headers, body: isi });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* bukan JSON */ }

  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('panenin:sesi-habis'));
    throw new Error(data?.pesan || 'Terjadi kesalahan. Silakan coba lagi.');
  }
  return data;
}

export const get = (path, params) => api(path, { params });
export const post = (path, body) => api(path, { method: 'POST', body: body ?? {} });
export const put = (path, body) => api(path, { method: 'PUT', body });
export const patch = (path, body) => api(path, { method: 'PATCH', body: body ?? {} });
export const del = (path) => api(path, { method: 'DELETE' });

// Mengecilkan foto dari ponsel agar ringan, lalu mengunggahnya. publik=true untuk foto produk.
export async function unggahFoto(file, publik = false) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Pilih file gambar (JPG atau PNG).');
  const bmp = await createImageBitmap(file);
  const skala = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const kanvas = document.createElement('canvas');
  kanvas.width = Math.round(bmp.width * skala);
  kanvas.height = Math.round(bmp.height * skala);
  kanvas.getContext('2d').drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
  const blob = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', 0.82));
  const form = new FormData();
  form.append('file', blob, 'foto.jpg');
  return post(`/berkas${publik ? '?publik=1' : ''}`, form);
}

// Mengambil gambar privat (mis. bukti transfer) dengan token, lalu mengubahnya menjadi URL sementara
export async function ambilGambarPrivat(id) {
  const res = await fetch(`${BASE}/berkas/${id}`, { headers: { Authorization: `Bearer ${ambilToken()}` } });
  if (!res.ok) throw new Error('Gambar tidak dapat dimuat.');
  return URL.createObjectURL(await res.blob());
}
