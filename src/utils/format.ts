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

export interface NumericDisplaySpec {
  target: number;
  decimals: number;
  useGrouping: boolean;
  suffix: string;
  formattedTarget: string;
}

/** Parse integers, Indonesian thousand-grouped counts (34.500+), and comma decimals (4,52 km2). */
export function parseNumericDisplay(raw: number | string, extraSuffix = ''): NumericDisplaySpec {
  if (typeof raw === 'number') {
    const decimals = Number.isInteger(raw) ? 0 : 2;
    const useGrouping = Math.abs(raw) >= 1000;
    const formatted = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping,
    }).format(raw);
    return {
      target: raw,
      decimals,
      useGrouping,
      suffix: extraSuffix,
      formattedTarget: `${formatted}${extraSuffix}`,
    };
  }

  const trimmed = raw.trim();
  const match = /^\s*([+-]?\d[\d.,]*)(.*)$/.exec(trimmed);
  if (!match) {
    return {
      target: 0,
      decimals: 0,
      useGrouping: false,
      suffix: `${trimmed}${extraSuffix}`,
      formattedTarget: `${trimmed}${extraSuffix}`,
    };
  }

  const [, numPart, rest] = match;
  const suffix = `${rest}${extraSuffix}`;
  const hasCommaDecimal = /,\d+$/.test(numPart);
  const useGrouping = /\.\d{3}(?!\d)/.test(numPart);
  let normalized = numPart;
  let decimals = 0;

  if (hasCommaDecimal) {
    decimals = (numPart.split(',').pop() ?? '').length;
    normalized = numPart.replace(/\./g, '').replace(',', '.');
  } else if (useGrouping) {
    normalized = numPart.replace(/\./g, '');
  } else if (/\.\d+$/.test(numPart)) {
    decimals = (numPart.split('.').pop() ?? '').length;
  }

  const parsed = Number(normalized);
  const target = Number.isFinite(parsed) ? parsed : 0;
  return {
    target,
    decimals,
    useGrouping,
    suffix,
    formattedTarget: `${trimmed}${extraSuffix}`,
  };
}

/** Format a live tween number matching the parsed Indonesian numeric specification. */
export function formatNumericDisplay(val: number, spec: NumericDisplaySpec): string {
  const factor = Math.pow(10, spec.decimals);
  const rounded = spec.decimals > 0 ? Math.round(val * factor) / factor : Math.round(val);
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: spec.decimals,
    maximumFractionDigits: spec.decimals,
    useGrouping: spec.useGrouping,
  }).format(rounded);
  return `${formatted}${spec.suffix}`;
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
  'foto-22': 'center 28%',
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

const DEFAULT_GALLERY_ORDER = [
  'foto-22',
  'foto-17',
  'foto-02',
  'foto-03',
  'foto-04',
  'foto-15',
  'foto-19',
  'foto-12',
  'foto-13',
  'foto-16',
  'foto-18',
  'foto-14',
  'foto-20',
  'foto-21',
];

const DEFAULT_GALLERY_RANK = new Map(DEFAULT_GALLERY_ORDER.map((id, idx) => [id, idx]));

/** Keeps custom uploads at the top and orders curated gallery slots consistently. */
export function sortGalleryItems<T extends { id: string; isUploaded?: boolean }>(items: T[]): T[] {
  return items.slice().sort((a, b) => {
    if (Boolean(a.isUploaded) !== Boolean(b.isUploaded)) {
      return a.isUploaded ? -1 : 1;
    }
    const rankA = DEFAULT_GALLERY_RANK.get(a.id) ?? 999;
    const rankB = DEFAULT_GALLERY_RANK.get(b.id) ?? 999;
    return rankA - rankB;
  });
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
