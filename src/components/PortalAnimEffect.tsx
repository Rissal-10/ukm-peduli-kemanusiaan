'use client';

import { useEffect } from 'react';
import type { PortalAnimationMode } from '@/lib/portal';

export function PortalAnimEffect({ mode }: { mode: PortalAnimationMode }) {
  useEffect(() => {
    if (!mode || mode === 'off') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.portal-reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const header = document.querySelector('.site-header');
    const onScroll = () => {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      }
    };
    if (header) {
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    let observer: IntersectionObserver | null = null;
    if (mode === 'motion' || mode === 'expressive') {
      const reveals = document.querySelectorAll<HTMLElement>('.portal-reveal');
      reveals.forEach((el, index) => {
        if (mode === 'expressive') {
          el.style.transitionDelay = `${Math.min(index * 45, 360)}ms`;
        }
      });

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer?.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -5% 0px', threshold: 0.08 }
      );

      reveals.forEach((el) => observer?.observe(el));
    }

    return () => {
      if (header) {
        window.removeEventListener('scroll', onScroll);
      }
      observer?.disconnect();
    };
  }, [mode]);

  return null;
}
