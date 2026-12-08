import crypto from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './db';

const SESSION_COOKIE = 'ukmpk_session';
const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export type SessionUser = {
  id: number;
  name: string;
  username: string;
  role: 'admin' | 'editor';
};

type TokenPayload = {
  uid: number;
  name?: string;
  username?: string;
  role?: 'admin' | 'editor';
  exp: number;
};

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    console.warn('SESSION_SECRET belum disetel di environment production!');
  }
  return 'dev-ukmpk-session-secret-change-in-production';
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
}

export function encodeSessionToken(
  userOrId: SessionUser | number,
  ttlSeconds = DEFAULT_TTL_SECONDS
): string {
  const payload: TokenPayload =
    typeof userOrId === 'number'
      ? {
          uid: userOrId,
          exp: Math.floor(Date.now() / 1000) + ttlSeconds,
        }
      : {
          uid: userOrId.id,
          name: userOrId.name,
          username: userOrId.username,
          role: userOrId.role,
          exp: Math.floor(Date.now() / 1000) + ttlSeconds,
        };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function decodeSessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as Partial<TokenPayload>;
    if (typeof parsed.uid !== 'number' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      uid: parsed.uid,
      name: typeof parsed.name === 'string' ? parsed.name : undefined,
      username: typeof parsed.username === 'string' ? parsed.username : undefined,
      role: parsed.role === 'admin' || parsed.role === 'editor' ? parsed.role : undefined,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export async function createSession(user: SessionUser): Promise<void> {
  const token = encodeSessionToken(user, DEFAULT_TTL_SECONDS);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DEFAULT_TTL_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

// React cache() mencegah query berulang dalam satu request; cookie bertanda tangan menghindari query DB sama sekali.
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const data = decodeSessionToken(token);
  if (!data) return null;

  if (data.name && data.username && data.role) {
    return {
      id: data.uid,
      name: data.name,
      username: data.username,
      role: data.role,
    };
  }

  // Fallback kompatibilitas untuk cookie sesi lama yang hanya menyimpan uid
  const user = await prisma.user.findUnique({
    where: { id: data.uid },
    select: { id: true, name: true, username: true, role: true },
  });

  return user ?? null;
});

export async function requireAuth(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();
  if (user.role !== 'admin') {
    redirect('/admin/dashboard');
  }
  return user;
}

export function isAdmin(user: SessionUser | null): boolean {
  return user?.role === 'admin';
}

export function isEditor(user: SessionUser | null): boolean {
  return user?.role === 'editor';
}
