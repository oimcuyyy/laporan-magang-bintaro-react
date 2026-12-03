import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PhotoDocItem } from '../types/report';
import {
  clearAllUploadedPhotos,
  deletePhotoRecord,
  loadAllPhotoRecords,
  savePhotoRecord,
  type StoredPhotoRecord,
} from '../utils/mediaStore';

export interface LocalPhotoEntry {
  record: StoredPhotoRecord;
  objectUrl: string;
}

function revokeUrlSafe(url: string | null | undefined) {
  if (!url) return;
  try {
    URL.revokeObjectURL(url);
  } catch {
    // Ignore revoke errors
  }
}

/** Manages IndexedDB-backed local photo uploads and default-slot replacements. */
export function useLocalMedia(basePhotos: PhotoDocItem[]) {
  const [uploadedPhotos, setUploadedPhotos] = useState<LocalPhotoEntry[]>([]);
  const [photoOverrides, setPhotoOverrides] = useState<Record<string, LocalPhotoEntry>>({});

  const urlsToRevokeRef = useRef<Set<string>>(new Set());

  const trackUrl = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    urlsToRevokeRef.current.add(url);
    return url;
  }, []);

  const releaseUrl = useCallback((url: string | null | undefined) => {
    if (!url) return;
    urlsToRevokeRef.current.delete(url);
    revokeUrlSafe(url);
  }, []);

  // Hydrate persisted photos from IndexedDB on initial mount
  useEffect(() => {
    let active = true;

    loadAllPhotoRecords()
      .then((photoRows) => {
        if (!active) return;

        const nextAdded: LocalPhotoEntry[] = [];
        const nextOverrides: Record<string, LocalPhotoEntry> = {};

        photoRows.forEach((rec) => {
          const objectUrl = trackUrl(rec.blob);
          if (rec.mode === 'replace' && rec.slotId) {
            nextOverrides[rec.slotId] = { record: rec, objectUrl };
          } else {
            nextAdded.push({ record: rec, objectUrl });
          }
        });

        setUploadedPhotos(nextAdded);
        setPhotoOverrides(nextOverrides);
      })
      .catch(() => {
        // Ignore IndexedDB unavailability
      });

    return () => {
      active = false;
      urlsToRevokeRef.current.forEach((url) => revokeUrlSafe(url));
      urlsToRevokeRef.current.clear();
    };
  }, [trackUrl]);

  const effectiveGalleryItems = useMemo<PhotoDocItem[]>(() => {
    const baseMerged = basePhotos.map((item) => {
      const ov = photoOverrides[item.id];
      if (!ov) return item;
      return {
        id: item.id,
        file: ov.objectUrl,
        kategori: ov.record.kategori || item.kategori,
        tanggal: ov.record.tanggal || item.tanggal,
        peserta: ov.record.peserta || item.peserta,
        judul: ov.record.judul || item.judul,
        caption: ov.record.caption || item.caption,
        isReplaced: true,
      };
    });

    const addedMapped: PhotoDocItem[] = uploadedPhotos
      .slice()
      .sort((a, b) => (b.record.createdAt || 0) - (a.record.createdAt || 0))
      .map((entry) => ({
        id: entry.record.id,
        file: entry.objectUrl,
        kategori: entry.record.kategori,
        tanggal: entry.record.tanggal,
        peserta: entry.record.peserta,
        judul: entry.record.judul,
        caption: entry.record.caption,
        isUploaded: true,
      }));

    return [...addedMapped, ...baseMerged];
  }, [basePhotos, photoOverrides, uploadedPhotos]);

  const replaceDefaultSlot = useCallback(
    async (record: StoredPhotoRecord) => {
      const res = await savePhotoRecord(record);
      const nextUrl = trackUrl(record.blob);
      setPhotoOverrides((prev) => {
        const slotId = record.slotId || '';
        const existing = prev[slotId];
        if (existing) releaseUrl(existing.objectUrl);
        return {
          ...prev,
          [slotId]: { record, objectUrl: nextUrl },
        };
      });
      return res;
    },
    [trackUrl, releaseUrl]
  );

  const addUploadedPhotos = useCallback(
    async (records: StoredPhotoRecord[]) => {
      const results = await Promise.all(
        records.map(async (record) => {
          const res = await savePhotoRecord(record);
          return {
            persisted: res.persisted,
            entry: { record, objectUrl: trackUrl(record.blob) } as LocalPhotoEntry,
          };
        })
      );
      setUploadedPhotos((prev) => [...prev, ...results.map((r) => r.entry)]);
      return {
        count: results.length,
        allPersisted: results.every((r) => r.persisted),
      };
    },
    [trackUrl]
  );

  const deleteUploadedPhoto = useCallback(
    async (id: string) => {
      setUploadedPhotos((prev) => {
        const target = prev.find((p) => p.record.id === id);
        if (target) releaseUrl(target.objectUrl);
        return prev.filter((p) => p.record.id !== id);
      });
      await deletePhotoRecord(id);
    },
    [releaseUrl]
  );

  const restoreDefaultSlot = useCallback(
    async (slotId: string) => {
      setPhotoOverrides((prev) => {
        const existing = prev[slotId];
        if (existing) releaseUrl(existing.objectUrl);
        const copy = { ...prev };
        delete copy[slotId];
        return copy;
      });
      await deletePhotoRecord(`replace-${slotId}`);
    },
    [releaseUrl]
  );

  const resetAllPhotos = useCallback(async () => {
    setUploadedPhotos((prev) => {
      prev.forEach((p) => releaseUrl(p.objectUrl));
      return [];
    });
    setPhotoOverrides((prev) => {
      Object.values(prev).forEach((entry) => releaseUrl(entry.objectUrl));
      return {};
    });
    await clearAllUploadedPhotos();
  }, [releaseUrl]);

  return {
    effectiveGalleryItems,
    uploadedPhotos,
    photoOverrides,
    localPhotoCount: uploadedPhotos.length + Object.keys(photoOverrides).length,
    totalPhotoCount: basePhotos.length + uploadedPhotos.length,
    replaceDefaultSlot,
    addUploadedPhotos,
    deleteUploadedPhoto,
    restoreDefaultSlot,
    resetAllPhotos,
  };
}
