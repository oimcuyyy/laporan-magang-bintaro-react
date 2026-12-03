export interface StoredPhotoRecord {
  id: string;
  mode: 'add' | 'replace';
  slotId: string | null;
  blob: Blob;
  fileName: string;
  fileSize: number;
  mimeType: string;
  kategori: string;
  tanggal: string;
  peserta: string;
  judul: string;
  caption: string;
  createdAt: number;
}

export interface StoredVideoRecord {
  id: string;
  blob: Blob;
  fileName: string;
  fileSize: number;
  mimeType: string;
  judul: string;
  createdAt: number;
}

const DB_NAME = 'pkl_bintaro_media_v1';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';
const STORE_VIDEO = 'video';
const VIDEO_KEY = 'highlight-video';

export const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 250 * 1024 * 1024;

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif'
]);
const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime'
]);
const ALLOWED_VIDEO_EXT = /\.(mp4|webm|ogv|mov)$/i;

let dbPromise: Promise<IDBDatabase> | null = null;
let memoryPhotos: StoredPhotoRecord[] = [];
let memoryVideo: StoredVideoRecord | null = null;

function isIndexedDbSupported(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.indexedDB);
  } catch {
    return false;
  }
}

export function formatBytes(bytes: number): string {
  const val = Number(bytes) || 0;
  if (val < 1024) return `${val} B`;
  if (val < 1024 * 1024) return `${(val / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(val / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function deriveTitleFromFileName(fileName: string): string {
  const base = String(fileName || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Dokumentasi Kegiatan PKL';
  return base
    .split(' ')
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

export function validateMediaFile(
  file: { name?: string; type?: string; size?: number } | null | undefined,
  kind: 'image' | 'video'
): { ok: true } | { ok: false; error: string } {
  if (!file || typeof file !== 'object') {
    return { ok: false, error: 'Pilih file terlebih dahulu sebelum menyimpan.' };
  }
  const name = String(file.name || '');
  const type = String(file.type || '').toLowerCase();
  const size = Number(file.size) || 0;

  if (size <= 0) {
    return { ok: false, error: `File "${name}" kosong atau rusak.` };
  }

  if (kind === 'image') {
    if (type === 'image/svg+xml' || /\.svg$/i.test(name)) {
      return {
        ok: false,
        error: 'Format SVG tidak diizinkan. Gunakan foto JPG, PNG, WebP, GIF, atau AVIF.'
      };
    }
    const validMime = Boolean(type && ALLOWED_IMAGE_MIMES.has(type));
    const validExt = !type && ALLOWED_IMAGE_EXT.test(name);
    if (!validMime && !validExt && !(type.startsWith('image/') && ALLOWED_IMAGE_EXT.test(name))) {
      return {
        ok: false,
        error: `File "${name}" bukan gambar yang didukung (JPG, PNG, WebP, GIF, AVIF).`
      };
    }
    if (size > MAX_PHOTO_BYTES) {
      return {
        ok: false,
        error: `Ukuran foto "${name}" (${formatBytes(size)}) melebihi batas 25 MB per file.`
      };
    }
    return { ok: true };
  }

  const validVidMime = Boolean(type && ALLOWED_VIDEO_MIMES.has(type));
  const validVidExt = ALLOWED_VIDEO_EXT.test(name);
  if (!validVidMime && !validVidExt) {
    return {
      ok: false,
      error: `Format video "${name}" belum didukung. Gunakan MP4, WebM, OGG, atau MOV.`
    };
  }
  if (size > MAX_VIDEO_BYTES) {
    return {
      ok: false,
      error: `Ukuran video "${name}" (${formatBytes(size)}) melebihi batas 250 MB untuk penyimpanan browser.`
    };
  }
  return { ok: true };
}

function openDatabase(): Promise<IDBDatabase> {
  if (!isIndexedDbSupported()) {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
          db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_VIDEO)) {
          db.createObjectStore(STORE_VIDEO, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Gagal membuka IndexedDB'));
      };
      req.onblocked = () => {
        dbPromise = null;
        reject(new Error('Penyimpanan lokal sedang terkunci oleh tab lain.'));
      };
    } catch (err) {
      dbPromise = null;
      reject(err);
    }
  });

  return dbPromise;
}

function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T> | void
): Promise<T | undefined> {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const request = operation(store);

        if (request) {
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error || new Error('Operasi penyimpanan gagal.'));
        } else {
          tx.oncomplete = () => resolve(undefined);
          tx.onerror = () => reject(tx.error || new Error('Transaksi penyimpanan gagal.'));
        }
      })
  );
}

export async function savePhotoRecord(
  record: StoredPhotoRecord
): Promise<{ persisted: boolean; record: StoredPhotoRecord }> {
  try {
    await runTx(STORE_PHOTOS, 'readwrite', (store) => store.put(record));
    return { persisted: true, record };
  } catch {
    const idx = memoryPhotos.findIndex((p) => p.id === record.id);
    if (idx >= 0) memoryPhotos[idx] = record;
    else memoryPhotos.push(record);
    return { persisted: false, record };
  }
}

export async function loadAllPhotoRecords(): Promise<StoredPhotoRecord[]> {
  try {
    const rows = await runTx<StoredPhotoRecord[]>(STORE_PHOTOS, 'readonly', (store) =>
      store.getAll()
    );
    return Array.isArray(rows) ? rows : [];
  } catch {
    return memoryPhotos.slice();
  }
}

export async function deletePhotoRecord(id: string): Promise<void> {
  try {
    await runTx(STORE_PHOTOS, 'readwrite', (store) => store.delete(id));
  } catch {
    memoryPhotos = memoryPhotos.filter((p) => p.id !== id);
  }
}

export async function clearAllUploadedPhotos(): Promise<void> {
  try {
    await runTx(STORE_PHOTOS, 'readwrite', (store) => store.clear());
  } catch {
    memoryPhotos = [];
  }
}

export async function saveVideoRecord(
  record: Omit<StoredVideoRecord, 'id'>
): Promise<{ persisted: boolean; record: StoredVideoRecord }> {
  const payload: StoredVideoRecord = {
    id: VIDEO_KEY,
    blob: record.blob,
    fileName: record.fileName,
    fileSize: record.fileSize,
    mimeType: record.mimeType,
    judul: record.judul,
    createdAt: record.createdAt || Date.now()
  };

  try {
    await runTx(STORE_VIDEO, 'readwrite', (store) => store.put(payload));
    return { persisted: true, record: payload };
  } catch {
    memoryVideo = payload;
    return { persisted: false, record: payload };
  }
}

export async function loadVideoRecord(): Promise<StoredVideoRecord | null> {
  try {
    const row = await runTx<StoredVideoRecord | undefined>(STORE_VIDEO, 'readonly', (store) =>
      store.get(VIDEO_KEY)
    );
    return row || null;
  } catch {
    return memoryVideo;
  }
}

export async function clearVideoRecord(): Promise<void> {
  try {
    await runTx(STORE_VIDEO, 'readwrite', (store) => store.delete(VIDEO_KEY));
  } catch {
    memoryVideo = null;
  }
}
