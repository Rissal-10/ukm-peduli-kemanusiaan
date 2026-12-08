import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { uploadImageFile } from '@/lib/media';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
    return NextResponse.json({ message: 'Akses ditolak.' }, { status: 403 });
  }

  const formData = await request.formData();
  const image = formData.get('image');

  if (!(image instanceof File)) {
    return NextResponse.json({ message: 'File gambar wajib dikirim.' }, { status: 422 });
  }

  const uploaded = await uploadImageFile(image, 'articles/content', { allowWebp: true });
  if ('error' in uploaded) {
    return NextResponse.json({ message: uploaded.error }, { status: 422 });
  }

  return NextResponse.json({ url: uploaded.url });
}
