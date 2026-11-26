# Panduan Deployment (Vercel + Neon)

## 1. Siapkan repository
Pastikan `.env` tidak ikut ter-commit (sudah ada di `.gitignore`). Push project ke GitHub.

## 2. Database production
Di Neon, buat branch/database production. Jalankan dari komputer Anda dengan `DATABASE_URL` production di `backend/.env`:
`npm run db:setup` (tabel, kategori, admin).

## 3. Import ke Vercel
1. vercel.com → Add New → Project → pilih repository `panenin`.
2. Framework Preset: **Other**. Root Directory: folder utama (jangan `frontend`). Biarkan Build/Output sesuai `vercel.json`.
3. Environment Variables (Settings → Environment Variables):
   - `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`
   - `REKENING_BANK`, `REKENING_NOMOR`, `REKENING_ATAS_NAMA`
   - `NODE_ENV=production`
   - `FRONTEND_URL` = alamat Vercel Anda (mis. https://panenin.vercel.app)
4. Deploy. HTTPS otomatis aktif.

## 4. Uji online
Buka `https://<domain>/api/health`, lalu login admin dan jalankan checklist di docs/PENGUJIAN.md.

## Catatan
- Foto disimpan di database Neon (dikecilkan otomatis oleh browser, maks 2 MB). Untuk skala besar, pindahkan ke object storage.
- Backup: aktifkan point-in-time restore/branching di Neon.
- Batas ukuran body request Vercel sekitar 4,5 MB.
