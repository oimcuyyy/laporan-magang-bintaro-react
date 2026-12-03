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
  'foto-17': 'center 45%',
  'foto-18': 'center 50%',
  'foto-19': 'center 35%',
  'foto-20': 'center 22%',
  'foto-21': 'center 30%',
};

export function getPhotoObjectPosition(photoId: string): string {
  return PHOTO_FOCUS_MAP[photoId] ?? 'center';
}

/**
 * Keeps the asymmetric gallery rows balanced across 3-column desktop and 2-column tablet grids
 * (e.g. 21 cards + 3 featured landscape slots = 24 tracks -> 8 full rows desktop, 12 tablet).
 */
export function isFeaturedGalleryCard(index: number, total: number, category: string): boolean {
  if (category !== 'Semua' || total < 3) return false;
  const rem = total % 3;
  const featuredCount = rem === 2 ? 1 : rem === 1 && total >= 10 ? 2 : total >= 18 ? 3 : 0;
  if (featuredCount >= 1 && index === 0) return true;
  if (featuredCount >= 2 && index === 9) return true;
  if (featuredCount >= 3 && index === 16) return true;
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
