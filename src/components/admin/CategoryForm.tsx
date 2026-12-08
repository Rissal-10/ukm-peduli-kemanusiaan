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
    <div className="max-w-2xl rounded-lg bg-white p-8 shadow">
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
            className={`w-full rounded-lg border px-4 py-2 focus:border-blue-500 focus:outline-none ${
              state.errors?.name ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {state.errors?.name && (
            <p className="mt-1 text-sm text-red-600">{state.errors.name}</p>
          )}
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {pending
              ? 'Menyimpan...'
              : isEdit
                ? 'Update Kategori'
                : 'Simpan Kategori'}
          </button>
          <Link
            href="/admin/categories"
            className="rounded-lg bg-gray-300 px-6 py-2 text-gray-700 hover:bg-gray-400"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
