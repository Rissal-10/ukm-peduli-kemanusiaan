import { del, put } from '@vercel/blob';
import { prisma } from './db';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
};

function detectImageMime(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return 'image/gif';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export async function uploadImageFile(
  file: File,
  folder: 'articles' | 'articles/content',
  options?: { allowWebp?: boolean }
): Promise<{ url: string } | { error: string }> {
  const allowWebp = options?.allowWebp ?? false;
  const allowedMimes = allowWebp
    ? ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    : ['image/jpeg', 'image/png', 'image/gif'];

  if (file.size === 0) {
    return { error: 'File gambar kosong.' };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: 'Ukuran gambar maksimal 2MB.' };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectImageMime(buffer);

  if (!detectedMime || !allowedMimes.includes(detectedMime)) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const fallbackMime = MIME_BY_EXT[ext];
    if (!fallbackMime || !allowedMimes.includes(fallbackMime) || !detectedMime) {
      return {
        error: allowWebp
          ? 'Format gambar tidak didukung. Gunakan JPEG, PNG, GIF, atau WebP.'
          : 'Format gambar tidak didukung. Gunakan JPEG, PNG, JPG, atau GIF.',
      };
    }
  }

  const safeName = (file.name || 'image').replace(/[^a-zA-Z0-9._-]/g, '_');

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${folder}/${Date.now()}-${safeName}`, buffer, {
      access: 'public',
      contentType: detectedMime,
    });
    return { url: blob.url };
  }

  // Fallback permanen di PostgreSQL jika BLOB_READ_WRITE_TOKEN belum dikonfigurasi
  const asset = await prisma.mediaAsset.create({
    data: {
      filename: safeName,
      mimeType: detectedMime,
      data: buffer,
    },
    select: { id: true },
  });

  return { url: `/api/media/${asset.id}` };
}

export async function deleteImageUrl(url: string | null | undefined): Promise<void> {
  if (!url) return;

  if (url.startsWith('/api/media/')) {
    const id = url.slice('/api/media/'.length).trim();
    if (id) {
      await prisma.mediaAsset.deleteMany({ where: { id } }).catch(() => {});
    }
    return;
  }

  if (process.env.BLOB_READ_WRITE_TOKEN && url.includes('.public.blob.vercel-storage.com/')) {
    await del(url).catch(() => {});
  }
}

export function resolveThumbnailUrl(thumbnail: string | null | undefined): string | null {
  if (!thumbnail) return null;
  if (
    thumbnail.startsWith('/') ||
    thumbnail.startsWith('http://') ||
    thumbnail.startsWith('https://') ||
    thumbnail.startsWith('data:image/')
  ) {
    return thumbnail;
  }
  return `/storage/${thumbnail}`;
}
