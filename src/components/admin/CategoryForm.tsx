'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import {
  createCategoryAction,
  updateCategoryAction,
  type CategoryFormState,
} from '@/actions/categories';

const initialState: CategoryFormState = {};

export function CategoryForm({
  category,
}: {
  category?: { id: number; name: string };
}) {
  const isEdit = Boolean(category);
  const action = category ? updateCategoryAction.bind(null, category.id) : createCategoryAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="max-w-2xl rounded-lg bg-white p-5 shadow sm:p-8">
      <form action={formAction} className="space-y-6">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-700">
            Nama Kategori
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            autoFocus
            defaultValue={category?.name ?? ''}
            className={`min-h-[44px] w-full rounded-lg border px-4 py-2 text-base focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm ${
              state.errors?.name ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {state.errors?.name && (
            <p className="mt-1 text-sm text-red-600">{state.errors.name}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <button
            type="submit"
            disabled={pending}
            className="min-h-[44px] rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 sm:min-h-0 sm:py-2"
          >
            {pending
              ? 'Menyimpan...'
              : isEdit
                ? 'Update Kategori'
                : 'Simpan Kategori'}
          </button>
          <Link
            href="/admin/categories"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-400 sm:min-h-0 sm:py-2"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
