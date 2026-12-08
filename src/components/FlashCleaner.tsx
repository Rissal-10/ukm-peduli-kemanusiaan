'use client';

import { useEffect } from 'react';

export function FlashCleaner() {
  useEffect(() => {
    document.cookie = 'ukmpk_flash=; Max-Age=0; path=/; SameSite=Lax';
  }, []);

  return null;
}
