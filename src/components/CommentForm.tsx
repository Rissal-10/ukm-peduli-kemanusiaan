'use client';

import { useActionState, useEffect, useRef } from 'react';
import { storeCommentAction, type CommentFormState } from '@/actions/comments';

const initialState: CommentFormState = {};

export function CommentForm({ articleId }: { articleId: number }) {
  const boundAction = storeCommentAction.bind(null, articleId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <div className="border border-neutral-200 bg-neutral-50 p-5 md:p-6">
      <p className="text-xs font-bold uppercase tracking-wide text-ink-900">Tulis komentar</p>

      {state.success && (
        <div className="mt-4 border-l-4 border-ukm-hijau bg-brand-50 px-4 py-2 text-sm text-ink-900">
          {state.success}
        </div>
      )}

      {state.errors?.general && (
        <div className="mt-4 border-l-4 border-ukm-merah bg-brand-50 px-4 py-2 text-sm text-ink-900">
          {state.errors.general}
        </div>
      )}

      <form ref={formRef} action={formAction} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-1 block text-xs font-semibold uppercase text-ink-500">
              Nama
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              defaultValue={state.values?.name ?? ''}
              className="input-field"
            />
            {state.errors?.name && <p className="mt-1 text-sm text-brand-600">{state.errors.name}</p>}
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold uppercase text-ink-500">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              defaultValue={state.values?.email ?? ''}
              className="input-field"
            />
            {state.errors?.email && <p className="mt-1 text-sm text-brand-600">{state.errors.email}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="body" className="mb-1 block text-xs font-semibold uppercase text-ink-500">
            Komentar
          </label>
          <textarea
            id="body"
            name="body"
            rows={4}
            required
            defaultValue={state.values?.body ?? ''}
            className="input-field"
          />
          {state.errors?.body && <p className="mt-1 text-sm text-brand-600">{state.errors.body}</p>}
        </div>
        <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto disabled:opacity-60">
          {pending ? 'Mengirim...' : 'Kirim'}
        </button>
      </form>
    </div>
  );
}
