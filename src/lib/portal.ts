export type PortalAnimationMode = 'off' | 'subtle' | 'motion' | 'expressive';

const ALLOWED_MODES: readonly PortalAnimationMode[] = ['off', 'subtle', 'motion', 'expressive'];

export function resolvePortalAnimation(previewParam?: string | null): PortalAnimationMode {
  if (process.env.NODE_ENV === 'development' && previewParam) {
    if (ALLOWED_MODES.includes(previewParam as PortalAnimationMode)) {
      return previewParam as PortalAnimationMode;
    }
  }

  const envVal = process.env.PORTAL_ANIMATION;
  if (envVal && ALLOWED_MODES.includes(envVal as PortalAnimationMode)) {
    return envVal as PortalAnimationMode;
  }

  return 'subtle';
}

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}
