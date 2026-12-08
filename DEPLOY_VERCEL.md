# Berita UKMPK (Versi Next.js — Siap Deploy ke Vercel)

Porting lengkap 1:1 dari `Project-UKMPK` (Laravel) ke **Next.js App Router + Tailwind CSS v4 + Prisma (PostgreSQL)** agar bisa langsung di-hosting ke **Vercel** tanpa fitur atau tampilan yang hilang.

## Fitur yang Dipertahankan 100%

- **Halaman Publik**: Beranda (Berita Utama 1 lead + 3 samping, Terbaru + paginasi, Terpopuler), Halaman Kategori + paginasi, Detail Artikel (format teks & ukuran font 11–24px, auto-embed YouTube `youtube-nocookie.com`, tombol bagikan X & Facebook, form komentar dengan rate-limit & moderasi, artikel terkait), dan mode animasi portal (`PORTAL_ANIMATION`).
- **Autentikasi & Role**: Login username + password (cookie sesi bertanda tangan HMAC-SHA256 + bcrypt), role `admin` (akses penuh) dan `editor` (hanya kelola artikel miliknya sendiri).
- **Panel Admin**: Dashboard statistik & aktivitas terbaru, CRUD Artikel + Quill 2.0.3 Rich Text Editor + upload thumbnail & gambar isi artikel (otomatis pakai **Vercel Blob** jika token diisi, atau fallback permanen ke PostgreSQL `/api/media/[id]`), CRUD Kategori (khusus admin, proteksi hapus jika masih ada artikel), Moderasi Komentar (Setujui / Tolak / Hapus), serta modal konfirmasi hapus.

---

## Langkah Deploy ke Vercel (Gratis)

### 1. Siapkan Database PostgreSQL Gratis
Pilih salah satu:
- **Neon** (https://neon.tech) atau **Vercel Storage → Neon**
- **Supabase** (https://supabase.com)

Salin connection string PostgreSQL (`postgresql://...`).

### 2. Upload Folder `Project-UKMPK-Next` ke GitHub
Push folder `Project-UKMPK-Next` ke repository GitHub baru (atau atur **Root Directory** = `Project-UKMPK-Next` jika satu repo).

### 3. Import ke Vercel & Isi Environment Variables
Di dashboard project Vercel → **Settings → Environment Variables**, tambahkan:

| Variable | Wajib? | Keterangan |
|---|---|---|
| `DATABASE_URL` | **Wajib** | Connection string PostgreSQL dari Neon / Supabase |
| `SESSION_SECRET` | **Wajib** | String acak panjang (minimal 32 karakter) untuk keamanan login |
| `BLOB_READ_WRITE_TOKEN` | Opsional | Token dari Vercel Blob. Jika dikosongkan, gambar tetap aman tersimpan di PostgreSQL (`/api/media/[id]`) |
| `PORTAL_ANIMATION` | Opsional | `off`, `subtle` (default), `motion`, atau `expressive` |
| `NEXT_PUBLIC_SITE_URL` | Opsional | Domain produksi Anda (otomatis terdeteksi dari `VERCEL_URL` jika kosong) |

### 4. Buat Tabel Database & Isi Data Awal (Seed)
Jalankan sekali dari komputer lokal (dengan `.env` berisi `DATABASE_URL` produksi yang sama):

```bash
cd Project-UKMPK-Next
npm install
npx prisma db push
npm run db:seed
```

Akun awal hasil seeder:
- **Admin**: username `admin` / password `admin123`
- **Editor**: username `editor` / password `editor123`

*(Segera ubah password/data setelah deploy jika digunakan secara publik.)*

### 5. Deploy!
Klik **Deploy** di Vercel. Build command default (`npm run build`) sudah otomatis menjalankan `prisma generate && next build`.

---

## Menjalankan Secara Lokal

```bash
cd Project-UKMPK-Next
cp .env.example .env
# Isi DATABASE_URL dan SESSION_SECRET di .env
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`.
