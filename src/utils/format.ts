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

/** Extract clean YouTube privacy-enhanced embed URL from youtube.com or youtu.be links. */
export function parseYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
      if (parsed.pathname.startsWith('/embed/')) {
        return `https://www.youtube-nocookie.com${parsed.pathname}`;
      }
    }
    return null;
  } catch {
    return null;
  }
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
