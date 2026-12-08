'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { clearSession, createSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { setFlash } from '@/lib/flash';
import { checkRateLimit } from '@/lib/rate-limit';

export type LoginFormState = {
  errors?: {
    username?: string;
    password?: string;
  };
  username?: string;
};

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  const errors: LoginFormState['errors'] = {};
  if (!username) errors.username = 'Username wajib diisi.';
  if (!password) errors.password = 'Password wajib diisi.';
  if (errors.username || errors.password) {
    return { errors, username };
  }

  const allowed = await checkRateLimit('login', 5, 60_000);
  if (!allowed) {
    return {
      errors: { username: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit.' },
      username,
    };
  }

  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    return { errors: { username: 'Username atau password salah.' }, username };
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return { errors: { username: 'Username atau password salah.' }, username };
  }

  await createSession({
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  });
  await setFlash('success', `Selamat datang, ${user.name}!`);
  redirect('/admin/dashboard');
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  await setFlash('success', 'Anda telah berhasil logout.');
  redirect('/login');
}
