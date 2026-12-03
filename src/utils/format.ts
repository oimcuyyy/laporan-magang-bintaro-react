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

/** Per-photo CSS object-position framing so portrait documentation keeps key subjects visible. */
const PHOTO_FOCUS_MAP: Record<string, string> = {
  'foto-12': 'center 36%',
  'foto-13': 'center 38%',
  'foto-14': 'center 35%',
  'foto-15': 'center 22%',
  'foto-16': 'center 40%',
};

export function getPhotoObjectPosition(photoId: string): string {
  return PHOTO_FOCUS_MAP[photoId] ?? 'center';
}

/**
 * Keeps the asymmetric gallery rows balanced across 3-column desktop and 2-column tablet grids
 * (e.g. 16 cards with 2 featured slots = 18 tracks -> 6 full rows on desktop, 9 on tablet).
 */
export function isFeaturedGalleryCard(index: number, total: number, category: string): boolean {
  if (category !== 'Semua' || total < 3) return false;
  if (index === 0) return total % 3 !== 0 || total >= 12;
  if (index === 9 && total >= 12 && (total + 2) % 3 === 0) return true;
  return false;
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
