import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { del, put } from '@vercel/blob';
import { prisma } from './db';
import { isR2Configured, R2_BUCKET_NAME, R2_PUBLIC_URL, r2Client } from './r2';

const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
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
  folder: 'articles' | 'articles/content'
): Promise<{ url: string; key?: string } | { error: string }> {
  if (file.size === 0) {
    return { error: 'File gambar kosong.' };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: 'Ukuran gambar maksimal 3MB.' };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectImageMime(buffer);

  if (!detectedMime || !ALLOWED_MIMES.includes(detectedMime)) {
    return {
      error: 'Format gambar tidak didukung. Gunakan JPEG, PNG, GIF, atau WebP.',
    };
  }

  const safeName = (file.name || 'image').replace(/[^a-zA-Z0-9._-]/g, '_');

  // 1. Cloudflare R2 (penyimpanan utama)
  if (isR2Configured && r2Client && R2_BUCKET_NAME && R2_PUBLIC_URL) {
    const now = new Date();
    const keyFolder = `berita/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
    const baseName = (file.name || 'image')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9.-]/g, '-')
      .toLowerCase() || 'image';
    const ext = EXT_BY_MIME[detectedMime] ?? 'bin';
    const key = `${keyFolder}/${Date.now()}-${baseName}.${ext}`;

    await r2Client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: detectedMime,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );

    return { url: `${R2_PUBLIC_URL}/${key}`, key };
  }

  // 2. Fallback Vercel Blob jika token tersedia
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${folder}/${Date.now()}-${safeName}`, buffer, {
      access: 'public',
      contentType: detectedMime,
    });
    return { url: blob.url };
  }

  // 3. Fallback permanen di PostgreSQL jika R2 & Blob belum dikonfigurasi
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

  if (isR2Configured && r2Client && R2_PUBLIC_URL && url.startsWith(`${R2_PUBLIC_URL}/`)) {
    const key = url.slice(R2_PUBLIC_URL.length + 1);
    if (key) {
      await r2Client
        .send(new DeleteObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key }))
        .catch(() => {});
    }
    return;
  }

  if (process.env.BLOB_READ_WRITE_TOKEN && url.includes('.public.blob.vercel-storage.com/')) {
    await del(url).catch(() => {});
  }
}

export { resolveImageUrl as resolveThumbnailUrl } from './image-url';
