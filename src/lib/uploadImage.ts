'use client';

import imageCompression from 'browser-image-compression';

const MAX_ORIGINAL_SIZE = 3 * 1024 * 1024; // 3 MB
export const MAX_IMAGES_PER_ARTICLE = 3;

/**
 * Memvalidasi ukuran asli lalu mengompres gambar di browser menjadi WebP ringan (~300 KB, maks 1280px).
 * GIF dibiarkan apa adanya agar animasinya tidak hilang.
 */
export async function compressImageFile(fileAsli: File): Promise<File> {
  if (fileAsli.size > MAX_ORIGINAL_SIZE) {
    throw new Error(`File "${fileAsli.name}" melebihi batas maksimal 3 MB.`);
  }

  if (fileAsli.type === 'image/gif') {
    return fileAsli;
  }

  const baseName = fileAsli.name.replace(/\.[^/.]+$/, '') || 'gambar';
  const fileKompres = await imageCompression(fileAsli, {
    maxSizeMB: 0.3, // Target maksimal 300 KB
    maxWidthOrHeight: 1280, // Resolusi tajam untuk artikel berita
    fileType: 'image/webp',
    useWebWorker: true,
  });

  return new File([fileKompres], `${baseName}.webp`, { type: 'image/webp' });
}

/**
 * Mengompres 1 gambar di browser lalu mengunggahnya ke Cloudflare R2 lewat /api/upload.
 */
export async function uploadSatuGambarKeR2(
  fileAsli: File,
  folder: 'articles' | 'articles/content' = 'articles/content'
): Promise<string> {
  const fileKompres = await compressImageFile(fileAsli);

  const formData = new FormData();
  formData.append('file', fileKompres, fileKompres.name);
  formData.append('folder', folder);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
    credentials: 'same-origin',
  });

  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string; message?: string };
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Gagal mengunggah gambar');
  }
  if (!data.url) {
    throw new Error('Respons upload tidak valid');
  }

  return data.url;
}
