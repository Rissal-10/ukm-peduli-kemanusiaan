'use client';

import { useActionState } from 'react';
import { loginAction, type LoginFormState } from '@/actions/auth';

const initialState: LoginFormState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="username"
          className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-500"
        >
          Username
        </label>
        <input
          type="text"
          id="username"
          name="username"
          required
          autoFocus
          defaultValue={state.username ?? ''}
          className={`input-field ${state.errors?.username ? 'border-brand-500' : ''}`}
        />
        {state.errors?.username && (
          <p className="mt-1 text-sm text-brand-600">{state.errors.username}</p>
        )}
      </div>
      <div>
        <label
          htmlFor="password"
          className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-500"
        >
          Password
        </label>
        <input type="password" id="password" name="password" required className="input-field" />
        {state.errors?.password && (
          <p className="mt-1 text-sm text-brand-600">{state.errors.password}</p>
        )}
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 disabled:opacity-60">
        {pending ? 'Memproses...' : 'Masuk'}
      </button>
    </form>
  );
}
