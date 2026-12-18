import { NextResponse } from 'next/server';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSessionUser } from '@/lib/auth';
import { isR2Configured, R2_BUCKET_NAME, R2_PUBLIC_URL, r2Client } from '@/lib/r2';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
  }

  try {
    const { url } = (await request.json()) as { url?: unknown };

    if (!url || typeof url !== 'string' || !R2_PUBLIC_URL || !url.startsWith(`${R2_PUBLIC_URL}/`)) {
      return NextResponse.json(
        { error: 'URL tidak valid atau bukan file R2' },
        { status: 400 }
      );
    }

    if (!isR2Configured || !r2Client) {
      return NextResponse.json({ error: 'Penyimpanan R2 belum dikonfigurasi' }, { status: 500 });
    }

    const key = url.slice(R2_PUBLIC_URL.length + 1);
    if (!key) {
      return NextResponse.json({ error: 'URL tidak valid atau bukan file R2' }, { status: 400 });
    }

    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error hapus dari R2:', error);
    return NextResponse.json({ error: 'Gagal menghapus gambar' }, { status: 500 });
  }
}
