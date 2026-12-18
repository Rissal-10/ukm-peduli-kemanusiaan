import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { uploadImageFile } from '@/lib/media';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
    }

    const folderField = formData.get('folder');
    const folder = folderField === 'articles' ? 'articles' : 'articles/content';

    const uploaded = await uploadImageFile(file, folder);
    if ('error' in uploaded) {
      return NextResponse.json({ error: uploaded.error }, { status: 400 });
    }

    return NextResponse.json({ url: uploaded.url, key: uploaded.key ?? null });
  } catch (error) {
    console.error('Error upload gambar:', error);
    return NextResponse.json({ error: 'Gagal mengunggah gambar' }, { status: 500 });
  }
}
