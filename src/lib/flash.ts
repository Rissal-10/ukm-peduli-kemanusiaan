import { cookies } from 'next/headers';

export const FLASH_COOKIE = 'ukmpk_flash';

export type FlashMessage = {
  type: 'success' | 'error';
  message: string;
};

export async function setFlash(type: 'success' | 'error', message: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(FLASH_COOKIE, JSON.stringify({ type, message }), {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60,
  });
}

export async function getFlash(): Promise<FlashMessage | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(FLASH_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<FlashMessage>;
    if ((parsed.type === 'success' || parsed.type === 'error') && typeof parsed.message === 'string') {
      return { type: parsed.type, message: parsed.message };
    }
  } catch {
    return null;
  }
  return null;
}
