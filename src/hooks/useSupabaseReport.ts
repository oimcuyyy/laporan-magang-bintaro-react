import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase, SUPABASE_STORAGE_BUCKET } from '../lib/supabase';
import type { JournalEntry, PhotoDocItem, SiteImageKey, SiteImagesMap } from '../types/report';
import type { StoredPhotoRecord } from '../utils/mediaStore';
import { sortGalleryItems } from '../utils/format';

interface JournalRow {
  id: string;
  tanggal: string;
  tanggal_label: string;
  hari: string;
  bulan: 'Oktober' | 'November';
  peserta: string;
  unit: string;
  divisi: string;
  pembimbing: string;
  lokasi: string;
  jam: string;
  aktivitas: string;
  deskripsi: string;
  hasil: string;
  sort_order: number;
}

interface DocumentationPhotoRow {
  id: string;
  sort_order: number;
  is_default: boolean;
  is_uploaded: boolean;
  is_replaced: boolean;
  storage_path: string;
  image_url: string;
  kategori: string;
  tanggal: string;
  peserta: string;
  judul: string;
  caption: string;
  default_storage_path: string | null;
  default_image_url: string | null;
  default_kategori: string | null;
  default_tanggal: string | null;
  default_peserta: string | null;
  default_judul: string | null;
  default_caption: string | null;
}

interface SiteImageRow {
  key: SiteImageKey;
  image_url: string;
}

function mapJournalRow(row: JournalRow): JournalEntry {
  return {
    id: row.id,
    tanggal: row.tanggal,
    tanggalLabel: row.tanggal_label,
    hari: row.hari,
    bulan: row.bulan,
    peserta: row.peserta,
    unit: row.unit,
    divisi: row.divisi,
    pembimbing: row.pembimbing,
    lokasi: row.lokasi,
    jam: row.jam,
    aktivitas: row.aktivitas,
    deskripsi: row.deskripsi,
    hasil: row.hasil,
  };
}

function mapPhotoRow(row: DocumentationPhotoRow): PhotoDocItem {
  return {
    id: row.id,
    file: row.image_url,
    storagePath: row.storage_path,
    kategori: row.kategori,
    tanggal: row.tanggal,
    peserta: row.peserta,
    judul: row.judul,
    caption: row.caption,
    isUploaded: row.is_uploaded,
    isReplaced: row.is_replaced,
  };
}

function sanitizeStorageFileName(fileName: string): string {
  const cleaned = String(fileName || 'foto.jpg')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'foto.jpg';
}

async function uploadToStorage(storagePath: string, file: Blob, mimeType?: string): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');

  const { error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(storagePath, file, {
      contentType: mimeType || undefined,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

async function removeStoragePaths(paths: string[]): Promise<void> {
  if (!supabase) return;
  const uploadPaths = paths.filter((p) => p && p.startsWith('uploads/'));
  if (!uploadPaths.length) return;
  await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove(uploadPaths);
}

/**
 * Fetches activity entries, gallery photo metadata, and site image URLs from Supabase
 * while preserving instant local fallback data when offline or unconfigured.
 */
export function useSupabaseReport(
  fallbackJurnal: JournalEntry[],
  fallbackPhotos: PhotoDocItem[]
) {
  const [jurnal, setJurnal] = useState<JournalEntry[]>(fallbackJurnal);
  const [photoRows, setPhotoRows] = useState<DocumentationPhotoRow[] | null>(null);
  const [siteImages, setSiteImages] = useState<SiteImagesMap>({});
  const [supabaseConnected, setSupabaseConnected] = useState(false);

  const fetchGalleryPhotos = useCallback(async () => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('documentation_photos')
      .select('*')
      .eq('is_archived', false)
      .order('is_uploaded', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data) return null;
    const typed = data as DocumentationPhotoRow[];
    setPhotoRows(typed);
    return typed;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    Promise.all([
      supabase
        .from('journal_entries')
        .select('*')
        .order('tanggal', { ascending: true })
        .order('sort_order', { ascending: true }),
      supabase
        .from('documentation_photos')
        .select('*')
        .eq('is_archived', false)
        .order('is_uploaded', { ascending: false })
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase.from('site_images').select('key, image_url'),
    ])
      .then(([journalRes, photosRes, siteRes]) => {
        if (!active) return;

        let anySuccess = false;

        if (!journalRes.error && Array.isArray(journalRes.data) && journalRes.data.length > 0) {
          setJurnal((journalRes.data as JournalRow[]).map(mapJournalRow));
          anySuccess = true;
        }

        if (!photosRes.error && Array.isArray(photosRes.data) && photosRes.data.length > 0) {
          setPhotoRows(photosRes.data as DocumentationPhotoRow[]);
          anySuccess = true;
        }

        if (!siteRes.error && Array.isArray(siteRes.data)) {
          const mapped: SiteImagesMap = {};
          (siteRes.data as SiteImageRow[]).forEach((row) => {
            mapped[row.key] = row.image_url;
          });
          setSiteImages(mapped);
          anySuccess = true;
        }

        if (anySuccess) {
          setSupabaseConnected(true);
        }
      })
      .catch(() => {
        // Keep local fallback seamlessly
      });

    return () => {
      active = false;
    };
  }, []);

  const cloudGalleryItems: PhotoDocItem[] =
    photoRows !== null ? sortGalleryItems(photoRows.map(mapPhotoRow)) : fallbackPhotos;

  const cloudCustomCount = photoRows
    ? photoRows.filter((row) => row.is_uploaded || row.is_replaced).length
    : 0;

  const cloudTotalPhotoCount = photoRows
    ? photoRows.filter((row) => row.is_default || row.is_uploaded).length
    : fallbackPhotos.length;

  const addCloudPhotos = useCallback(
    async (records: StoredPhotoRecord[]): Promise<{ count: number; allPersisted: boolean }> => {
      if (!supabase) return { count: 0, allPersisted: false };

      let saved = 0;
      for (const record of records) {
        const storagePath = `uploads/${record.id}-${sanitizeStorageFileName(record.fileName)}`;
        const publicUrl = await uploadToStorage(storagePath, record.blob, record.mimeType);

        const { error } = await supabase.from('documentation_photos').insert({
          id: record.id,
          sort_order: 100,
          is_default: false,
          is_uploaded: true,
          is_replaced: false,
          storage_path: storagePath,
          image_url: publicUrl,
          kategori: record.kategori,
          tanggal: record.tanggal,
          peserta: record.peserta,
          judul: record.judul,
          caption: record.caption,
        });

        if (error) {
          await removeStoragePaths([storagePath]);
          throw error;
        }
        saved += 1;
      }

      await fetchGalleryPhotos();
      return { count: saved, allPersisted: saved === records.length };
    },
    [fetchGalleryPhotos]
  );

  const replaceCloudSlot = useCallback(
    async (record: StoredPhotoRecord): Promise<{ persisted: boolean }> => {
      if (!supabase || !record.slotId) return { persisted: false };

      const slotId = record.slotId;
      const existingSlot = photoRows?.find((row) => row.id === slotId);
      const oldUploadPath =
        existingSlot && existingSlot.is_replaced && existingSlot.storage_path.startsWith('uploads/')
          ? existingSlot.storage_path
          : null;

      const storagePath = `uploads/slot-${slotId}-${Date.now()}-${sanitizeStorageFileName(record.fileName)}`;
      const publicUrl = await uploadToStorage(storagePath, record.blob, record.mimeType);

      const { error } = await supabase
        .from('documentation_photos')
        .update({
          is_replaced: true,
          is_uploaded: false,
          storage_path: storagePath,
          image_url: publicUrl,
          kategori: record.kategori,
          tanggal: record.tanggal,
          peserta: record.peserta,
          judul: record.judul,
          caption: record.caption,
        })
        .eq('id', slotId)
        .eq('is_default', true);

      if (error) {
        await removeStoragePaths([storagePath]);
        throw error;
      }

      if (oldUploadPath) {
        await removeStoragePaths([oldUploadPath]);
      }

      await fetchGalleryPhotos();
      return { persisted: true };
    },
    [photoRows, fetchGalleryPhotos]
  );

  const deleteCloudPhoto = useCallback(
    async (id: string) => {
      if (!supabase) return;
      const target = photoRows?.find((row) => row.id === id && row.is_uploaded);

      const { error } = await supabase
        .from('documentation_photos')
        .delete()
        .eq('id', id)
        .eq('is_uploaded', true)
        .eq('is_default', false);

      if (error) throw error;

      if (target?.storage_path) {
        await removeStoragePaths([target.storage_path]);
      }

      await fetchGalleryPhotos();
    },
    [photoRows, fetchGalleryPhotos]
  );

  const restoreCloudSlot = useCallback(
    async (slotId: string) => {
      if (!supabase) return;
      const target = photoRows?.find((row) => row.id === slotId && row.is_default);
      if (!target || !target.default_storage_path || !target.default_image_url) return;

      const oldPath = target.storage_path;

      const { error } = await supabase
        .from('documentation_photos')
        .update({
          is_replaced: false,
          is_uploaded: false,
          storage_path: target.default_storage_path,
          image_url: target.default_image_url,
          kategori: target.default_kategori ?? target.kategori,
          tanggal: target.default_tanggal ?? target.tanggal,
          peserta: target.default_peserta ?? target.peserta,
          judul: target.default_judul ?? target.judul,
          caption: target.default_caption ?? target.caption,
        })
        .eq('id', slotId)
        .eq('is_default', true);

      if (error) throw error;

      if (oldPath && oldPath.startsWith('uploads/')) {
        await removeStoragePaths([oldPath]);
      }

      await fetchGalleryPhotos();
    },
    [photoRows, fetchGalleryPhotos]
  );

  const resetAllCloudPhotos = useCallback(async () => {
    if (!supabase || !photoRows) return;

    const uploadedIds = photoRows.filter((row) => row.is_uploaded).map((row) => row.id);
    const replacedSlots = photoRows.filter((row) => row.is_default && row.is_replaced);
    const pathsToRemove = photoRows
      .filter((row) => row.is_uploaded || row.is_replaced)
      .map((row) => row.storage_path);

    if (uploadedIds.length > 0) {
      const { error } = await supabase
        .from('documentation_photos')
        .delete()
        .in('id', uploadedIds)
        .eq('is_uploaded', true)
        .eq('is_default', false);
      if (error) throw error;
    }

    for (const slot of replacedSlots) {
      if (!slot.default_storage_path || !slot.default_image_url) continue;
      const { error } = await supabase
        .from('documentation_photos')
        .update({
          is_replaced: false,
          is_uploaded: false,
          storage_path: slot.default_storage_path,
          image_url: slot.default_image_url,
          kategori: slot.default_kategori ?? slot.kategori,
          tanggal: slot.default_tanggal ?? slot.tanggal,
          peserta: slot.default_peserta ?? slot.peserta,
          judul: slot.default_judul ?? slot.judul,
          caption: slot.default_caption ?? slot.caption,
        })
        .eq('id', slot.id)
        .eq('is_default', true);
      if (error) throw error;
    }

    await removeStoragePaths(pathsToRemove);
    await fetchGalleryPhotos();
  }, [photoRows, fetchGalleryPhotos]);

  return {
    isCloudReady: isSupabaseConfigured && supabaseConnected && photoRows !== null,
    jurnal,
    siteImages,
    cloudGalleryItems,
    cloudCustomCount,
    cloudTotalPhotoCount,
    addCloudPhotos,
    replaceCloudSlot,
    deleteCloudPhoto,
    restoreCloudSlot,
    resetAllCloudPhotos,
  };
}
