'use client';

import Link from 'next/link';
import { startTransition, useActionState, useState } from 'react';
import {
  createArticleAction,
  updateArticleAction,
  type ArticleFormState,
} from '@/actions/articles';
import { resolveImageUrl as resolveThumbnailUrl } from '@/lib/image-url';
import { uploadSatuGambarKeR2 } from '@/lib/uploadImage';
import { RichEditor } from './RichEditor';

type CategoryOption = {
  id: number;
  name: string;
};

type ArticleEditData = {
  id: number;
  title: string;
  categoryId: number;
  status: 'draft' | 'published';
  isFeatured: boolean;
  thumbnail: string | null;
  content: string;
};

const initialState: ArticleFormState = {};

export function ArticleForm({
  categories,
  article,
}: {
  categories: CategoryOption[];
  article?: ArticleEditData;
}) {
  const isEdit = Boolean(article);
  const action = article ? updateArticleAction.bind(null, article.id) : createArticleAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [contentHtml, setContentHtml] = useState(article?.content ?? '');
  const [uploading, setUploading] = useState(false);

  const currentThumb = resolveThumbnailUrl(article?.thumbnail);
  const busy = pending || uploading;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;

    const quill = window.__ukmpkQuill;
    if (quill) {
      const html = quill.root.innerHTML;
      const plain = quill.getText().trim();
      const hasImage = /<img\b/i.test(html);
      if (plain.length < 10 && !hasImage) {
        alert('Isi artikel minimal 10 karakter (atau sisipkan gambar).');
        quill.focus();
        return;
      }
      if ((plain !== '' || hasImage) && html !== '<p><br></p>') {
        setContentHtml(html);
        const hiddenInput = form.elements.namedItem('content') as HTMLInputElement | null;
        if (hiddenInput) hiddenInput.value = html;
      }
    }

    const thumbnailInput = form.elements.namedItem('thumbnail') as HTMLInputElement | null;
    const thumbnailUrlInput = form.elements.namedItem('thumbnail_url') as HTMLInputElement | null;
    const file = thumbnailInput?.files?.[0];

    if (thumbnailUrlInput) thumbnailUrlInput.value = '';

    // Upload thumbnail langsung dari browser (kompres WebP) sebelum submit server action
    if (file) {
      try {
        setUploading(true);
        const url = await uploadSatuGambarKeR2(file, 'articles');
        if (thumbnailUrlInput) thumbnailUrlInput.value = url;
        // Kosongkan input file agar server action tidak mengunggah ulang
        if (thumbnailInput) thumbnailInput.value = '';
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Gagal mengunggah gambar thumbnail.');
        setUploading(false);
        return;
      } finally {
        setUploading(false);
      }
    }

    const formData = new FormData(form);
    startTransition(() => {
      formAction(formData);
    });
  };

  return (
    <div className="max-w-4xl rounded-lg bg-white p-5 shadow sm:p-8">
      {state.errors?.general && (
        <div className="mb-6 rounded border border-red-400 bg-red-100 px-4 py-3 text-sm text-red-700">
          {state.errors.general}
        </div>
      )}

      <form
        id="article-form"
        action={formAction}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-medium text-gray-700">
            Judul
          </label>
          <input
            type="text"
            id="title"
            name="title"
            required
            autoFocus
            defaultValue={article?.title ?? ''}
            className={`min-h-[44px] w-full rounded-lg border px-4 py-2 text-base focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm ${
              state.errors?.title ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {state.errors?.title && (
            <p className="mt-1 text-sm text-red-600">{state.errors.title}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="category_id" className="mb-2 block text-sm font-medium text-gray-700">
              Kategori
            </label>
            <select
              id="category_id"
              name="category_id"
              required
              defaultValue={article ? String(article.categoryId) : ''}
              className="min-h-[44px] w-full rounded-lg border border-gray-300 px-4 py-2 text-base focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm"
            >
              {!isEdit && <option value="">-- Pilih Kategori --</option>}
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {state.errors?.category_id && (
              <p className="mt-1 text-sm text-red-600">{state.errors.category_id}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="mb-2 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              id="status"
              name="status"
              required
              defaultValue={article?.status ?? 'draft'}
              className="min-h-[44px] w-full rounded-lg border border-gray-300 px-4 py-2 text-base focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Dipublikasikan</option>
            </select>
            {state.errors?.status && (
              <p className="mt-1 text-sm text-red-600">{state.errors.status}</p>
            )}
          </div>
        </div>

        <div>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              name="is_featured"
              value="1"
              defaultChecked={article?.isFeatured ?? false}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Jadikan berita utama (headline di beranda)
            </span>
          </label>
        </div>

        <div>
          <label htmlFor="thumbnail" className="mb-2 block text-sm font-medium text-gray-700">
            Gambar Thumbnail
          </label>
          {currentThumb && (
            <div className="mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentThumb}
                alt={article?.title ?? 'Thumbnail'}
                className="h-32 w-32 rounded object-cover"
              />
            </div>
          )}
          <input type="hidden" name="thumbnail_url" defaultValue="" />
          <input
            type="file"
            id="thumbnail"
            name="thumbnail"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-sm text-gray-500">
            Format: JPEG, PNG, GIF, WebP. Maks. 3MB — otomatis dikompres ke WebP sebelum diunggah ke Cloudflare R2.
          </p>
          {state.errors?.thumbnail && (
            <p className="mt-1 text-sm text-red-600">{state.errors.thumbnail}</p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Isi Artikel</label>
          <input type="hidden" name="content" value={contentHtml} />
          <RichEditor initialValue={article?.content ?? ''} onChange={setContentHtml} />
          {state.errors?.content && (
            <p className="mt-1 text-sm text-red-600">{state.errors.content}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 sm:min-h-0 sm:py-2"
          >
            {uploading
              ? 'Mengunggah gambar...'
              : pending
                ? 'Menyimpan...'
                : isEdit
                  ? 'Update Artikel'
                  : 'Simpan Artikel'}
          </button>
          <Link
            href="/admin/articles"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-400 sm:min-h-0 sm:py-2"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
