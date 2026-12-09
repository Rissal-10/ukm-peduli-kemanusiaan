'use client';

import { useActionState, useEffect, useRef } from 'react';
import {
  adminResetUserPasswordAction,
  changeOwnPasswordAction,
  type ChangePasswordState,
  type ResetUserPasswordState,
} from '@/actions/account';

type OtherUser = {
  id: number;
  name: string;
  username: string;
  role: 'admin' | 'editor';
};

const ownInitial: ChangePasswordState = {};
const resetInitial: ResetUserPasswordState = {};

export function AccountPasswordForms({
  isAdmin,
  otherUsers,
}: {
  isAdmin: boolean;
  otherUsers: OtherUser[];
}) {
  const [ownState, ownAction, ownPending] = useActionState(changeOwnPasswordAction, ownInitial);
  const [resetState, resetAction, resetPending] = useActionState(
    adminResetUserPasswordAction,
    resetInitial
  );

  const ownFormRef = useRef<HTMLFormElement>(null);
  const resetFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!ownPending && !ownState.errors) {
      ownFormRef.current?.reset();
    }
  }, [ownPending, ownState]);

  useEffect(() => {
    if (!resetPending && !resetState.errors) {
      resetFormRef.current?.reset();
    }
  }, [resetPending, resetState]);

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-8 lg:grid-cols-2">
      {/* Form Ganti Password Sendiri */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h3 className="text-lg font-bold text-gray-800">Ganti Password Saya</h3>
        <p className="mt-1 text-sm text-gray-500">
          Minimal 8 karakter. Gunakan kombinasi huruf, angka, dan simbol agar aman.
        </p>

        {ownState.errors?.general && (
          <div className="mt-4 rounded border border-red-400 bg-red-100 px-4 py-2 text-sm text-red-700">
            {ownState.errors.general}
          </div>
        )}

        <form ref={ownFormRef} action={ownAction} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="current_password"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Password Lama
            </label>
            <input
              type="password"
              id="current_password"
              name="current_password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            />
            {ownState.errors?.current_password && (
              <p className="mt-1 text-sm text-red-600">{ownState.errors.current_password}</p>
            )}
          </div>

          <div>
            <label htmlFor="new_password" className="mb-1 block text-sm font-medium text-gray-700">
              Password Baru
            </label>
            <input
              type="password"
              id="new_password"
              name="new_password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            />
            {ownState.errors?.new_password && (
              <p className="mt-1 text-sm text-red-600">{ownState.errors.new_password}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirm_password"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Konfirmasi Password Baru
            </label>
            <input
              type="password"
              id="confirm_password"
              name="confirm_password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            />
            {ownState.errors?.confirm_password && (
              <p className="mt-1 text-sm text-red-600">{ownState.errors.confirm_password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={ownPending}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {ownPending ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        </form>
      </div>

      {/* Form Reset Password Akun Lain (Admin Only) */}
      {isAdmin && otherUsers.length > 0 && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="text-lg font-bold text-gray-800">Ubah Password Akun Redaksi Lain</h3>
          <p className="mt-1 text-sm text-gray-500">
            Khusus admin: langsung perbarui password akun editor (atau akun lain) tanpa perlu logout.
          </p>

          {resetState.errors?.general && (
            <div className="mt-4 rounded border border-red-400 bg-red-100 px-4 py-2 text-sm text-red-700">
              {resetState.errors.general}
            </div>
          )}

          <form ref={resetFormRef} action={resetAction} className="mt-5 space-y-4">
            <div>
              <label htmlFor="user_id" className="mb-1 block text-sm font-medium text-gray-700">
                Pilih Akun
              </label>
              <select
                id="user_id"
                name="user_id"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              >
                {otherUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} (@{u.username} — {u.role})
                  </option>
                ))}
              </select>
              {resetState.errors?.user_id && (
                <p className="mt-1 text-sm text-red-600">{resetState.errors.user_id}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="other_new_password"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Password Baru
              </label>
              <input
                type="password"
                id="other_new_password"
                name="new_password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              />
              {resetState.errors?.new_password && (
                <p className="mt-1 text-sm text-red-600">{resetState.errors.new_password}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="other_confirm_password"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                id="other_confirm_password"
                name="confirm_password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              />
              {resetState.errors?.confirm_password && (
                <p className="mt-1 text-sm text-red-600">{resetState.errors.confirm_password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={resetPending}
              className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {resetPending ? 'Menyimpan...' : 'Update Password Akun'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
