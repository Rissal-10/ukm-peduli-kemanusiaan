'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { requireAdmin, requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { setFlash } from '@/lib/flash';

export type ChangePasswordState = {
  errors?: {
    current_password?: string;
    new_password?: string;
    confirm_password?: string;
    general?: string;
  };
};

export type ResetUserPasswordState = {
  errors?: {
    user_id?: string;
    new_password?: string;
    confirm_password?: string;
    general?: string;
  };
};

export async function changeOwnPasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  const sessionUser = await requireAuth();

  const currentPassword = String(formData.get('current_password') ?? '');
  const newPassword = String(formData.get('new_password') ?? '');
  const confirmPassword = String(formData.get('confirm_password') ?? '');

  const errors: ChangePasswordState['errors'] = {};
  if (!currentPassword) errors.current_password = 'Password lama wajib diisi.';
  if (!newPassword) {
    errors.new_password = 'Password baru wajib diisi.';
  } else if (newPassword.length < 8) {
    errors.new_password = 'Password baru minimal 8 karakter.';
  } else if (newPassword.length > 100) {
    errors.new_password = 'Password baru maksimal 100 karakter.';
  }
  if (newPassword !== confirmPassword) {
    errors.confirm_password = 'Konfirmasi password tidak cocok.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, password: true },
  });

  if (!dbUser) {
    return { errors: { general: 'Akun tidak ditemukan.' } };
  }

  const valid = await bcrypt.compare(currentPassword, dbUser.password);
  if (!valid) {
    return { errors: { current_password: 'Password lama salah.' } };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: dbUser.id },
    data: { password: hashedPassword },
  });

  await setFlash('success', 'Password Anda berhasil diperbarui.');
  revalidatePath('/admin/account');
  return {};
}

export async function adminResetUserPasswordAction(
  _prevState: ResetUserPasswordState,
  formData: FormData
): Promise<ResetUserPasswordState> {
  const admin = await requireAdmin();

  const userId = Number.parseInt(String(formData.get('user_id') ?? ''), 10);
  const newPassword = String(formData.get('new_password') ?? '');
  const confirmPassword = String(formData.get('confirm_password') ?? '');

  const errors: ResetUserPasswordState['errors'] = {};
  if (!Number.isFinite(userId)) {
    errors.user_id = 'Pilih akun yang ingin diubah.';
  } else if (userId === admin.id) {
    errors.user_id = 'Gunakan form "Ganti Password Saya" untuk akun Anda sendiri.';
  }

  if (!newPassword) {
    errors.new_password = 'Password baru wajib diisi.';
  } else if (newPassword.length < 8) {
    errors.new_password = 'Password baru minimal 8 karakter.';
  } else if (newPassword.length > 100) {
    errors.new_password = 'Password baru maksimal 100 karakter.';
  }

  if (newPassword !== confirmPassword) {
    errors.confirm_password = 'Konfirmasi password tidak cocok.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, username: true },
  });

  if (!target) {
    return { errors: { user_id: 'Akun tidak ditemukan.' } };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: target.id },
    data: { password: hashedPassword },
  });

  await setFlash('success', `Password untuk akun ${target.username} (${target.name}) berhasil diperbarui.`);
  revalidatePath('/admin/account');
  return {};
}
