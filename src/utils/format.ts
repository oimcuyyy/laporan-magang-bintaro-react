import type { SyntheticEvent } from 'react';

/** Map service unit strings to CSS badge variants cleanly via lookup table. */
const UNIT_BADGE_MAP: Record<string, string> = {
  'PTSP & Web': 'unit-ptsp',
  'PTSP Bintaro': 'unit-ptsp',
  Dukcapil: 'unit-dukcapil',
  'Dukcapil & Dinsos': 'unit-dinsos',
  'IT & Web': 'unit-it',
};

export function unitClassName(unit: string): string {
  return UNIT_BADGE_MAP[unit] ?? 'unit-kelurahan';
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

/** Swap an image back to a bundled asset path once if a remote CDN URL fails offline. */
export function handleImageFallback(
  event: SyntheticEvent<HTMLImageElement>,
  fallbackSrc: string | undefined
): void {
  if (!fallbackSrc) return;
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = fallbackSrc;
}
