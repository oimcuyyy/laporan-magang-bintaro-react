import { useEffect, useRef, useState, type FormEvent } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import type { PhotoDocItem } from '../types/report';
import {
  deriveTitleFromFileName,
  formatBytes,
  validateMediaFile,
  type StoredPhotoRecord,
} from '../utils/mediaStore';

interface QueuedPhoto {
  file: File;
  previewUrl: string;
}

interface PhotoUploadPanelProps {
  isOpen: boolean;
  isCloudStorage?: boolean;
  onClose: () => void;
  basePhotos: PhotoDocItem[];
  localPhotoCount: number;
  onAddPhotos: (records: StoredPhotoRecord[]) => Promise<{ count: number; allPersisted: boolean }>;
  onReplaceSlot: (record: StoredPhotoRecord) => Promise<{ persisted: boolean }>;
  onResetAll: () => Promise<void>;
}

const CATEGORIES = [
  'Aktivitas Pekerjaan',
  'Lingkungan Kerja',
  'Briefing & Diskusi',
  'Proses Pengerjaan Proyek',
  'Hasil Kerja',
] as const;

export function PhotoUploadPanel({
  isOpen,
  isCloudStorage = false,
  onClose,
  basePhotos,
  localPhotoCount,
  onAddPhotos,
  onReplaceSlot,
  onResetAll,
}: PhotoUploadPanelProps) {
  const [uploadMode, setUploadMode] = useState<'add' | 'replace'>('add');
  const [slotId, setSlotId] = useState<string>(() => basePhotos[0]?.id ?? 'foto-01');
  const [queued, setQueued] = useState<QueuedPhoto[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const [kategori, setKategori] = useState<string>('Aktivitas Pekerjaan');
  const [peserta, setPeserta] = useState<string>('Muhammad Rochimuloh');
  const [judul, setJudul] = useState('');
  const [tanggal, setTanggal] = useState('30 November 2026');
  const [caption, setCaption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const addModeBtnRef = useRef<HTMLButtonElement>(null);
  const queuedUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      addModeBtnRef.current?.focus();
    }
  }, [isOpen]);

  // Revoke preview URLs when component unmounts
  useEffect(() => {
    return () => {
      queuedUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore
        }
      });
    };
  }, []);

  const clearQueue = () => {
    queuedUrlsRef.current.forEach((url) => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore
      }
    });
    queuedUrlsRef.current = [];
    setQueued([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleModeSwitch = (mode: 'add' | 'replace') => {
    setUploadMode(mode);
    setStatusMsg(null);
    if (mode === 'replace' && queued.length > 1) {
      const [first, ...rest] = queued;
      rest.forEach((item) => {
        try {
          URL.revokeObjectURL(item.previewUrl);
        } catch {
          // Ignore
        }
      });
      queuedUrlsRef.current = [first.previewUrl];
      setQueued([first]);
    }
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || !fileList.length) return;
    const files = Array.from(fileList);
    const rejected: string[] = [];
    const accepted: File[] = [];

    files.forEach((f) => {
      const check = validateMediaFile(f, 'image');
      if (check.ok) accepted.push(f);
      else rejected.push(check.error);
    });

    if (rejected.length) {
      setStatusMsg({ text: rejected[0], isError: true });
    } else {
      setStatusMsg(null);
    }

    if (!accepted.length) return;

    if (uploadMode === 'replace') {
      clearQueue();
      const first = accepted[0];
      const url = URL.createObjectURL(first);
      queuedUrlsRef.current = [url];
      setQueued([{ file: first, previewUrl: url }]);
    } else {
      const nextEntries = accepted.map((file) => {
        const url = URL.createObjectURL(file);
        queuedUrlsRef.current.push(url);
        return { file, previewUrl: url };
      });
      setQueued((prev) => [...prev, ...nextEntries]);
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeQueuedIndex = (idx: number) => {
    setQueued((prev) => {
      const target = prev[idx];
      if (target) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch {
          // Ignore
        }
        queuedUrlsRef.current = queuedUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!queued.length) {
      setStatusMsg({
        text: 'Pilih minimal satu file foto terlebih dahulu dari tombol atau area seret & lepas.',
        isError: true,
      });
      return;
    }

    const customTitle = judul.trim();
    const customCaption = caption.trim();
    const cleanDate = tanggal.trim() || '30 November 2026';

    setIsSubmitting(true);
    setStatusMsg(null);

    try {
      if (uploadMode === 'replace') {
        const baseSlot = basePhotos.find((d) => d.id === slotId);
        const firstItem = queued[0];
        const recReplace: StoredPhotoRecord = {
          id: `replace-${slotId}`,
          mode: 'replace',
          slotId,
          blob: firstItem.file,
          fileName: firstItem.file.name,
          fileSize: firstItem.file.size,
          mimeType: firstItem.file.type,
          kategori: kategori || baseSlot?.kategori || 'Aktivitas Pekerjaan',
          tanggal: cleanDate || baseSlot?.tanggal || '30 November 2026',
          peserta: peserta || baseSlot?.peserta || 'Muhammad Rochimuloh',
          judul:
            customTitle || baseSlot?.judul || deriveTitleFromFileName(firstItem.file.name),
          caption:
            customCaption || baseSlot?.caption || 'Dokumentasi kegiatan PKL Kantor Kelurahan Bintaro.',
          createdAt: Date.now(),
        };

        const res = await onReplaceSlot(recReplace);
        clearQueue();
        setJudul('');
        setCaption('');
        setStatusMsg({
          text: res.persisted
            ? isCloudStorage
              ? `Foto "${recReplace.judul}" berhasil diganti dan tersimpan di Supabase.`
              : `Foto "${recReplace.judul}" berhasil diganti dan tersimpan di browser.`
            : 'Foto berhasil diganti untuk sesi ini (penyimpanan permanen tidak tersedia).',
          isError: false,
        });
        return;
      }

      const now = Date.now();
      const records: StoredPhotoRecord[] = queued.map((item, idx) => {
        const titleText = customTitle
          ? queued.length > 1
            ? `${customTitle} (${idx + 1})`
            : customTitle
          : deriveTitleFromFileName(item.file.name);

        return {
          id: `upload-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          mode: 'add',
          slotId: null,
          blob: item.file,
          fileName: item.file.name,
          fileSize: item.file.size,
          mimeType: item.file.type,
          kategori,
          tanggal: cleanDate,
          peserta,
          judul: titleText,
          caption:
            customCaption || `Dokumentasi kegiatan PKL di Kantor Kelurahan Bintaro (${peserta}).`,
          createdAt: now + idx,
        };
      });

      const summary = await onAddPhotos(records);
      clearQueue();
      setJudul('');
      setCaption('');
      setStatusMsg({
        text: summary.allPersisted
          ? isCloudStorage
            ? `${summary.count} foto baru berhasil diunggah ke Supabase Storage & tersimpan di database.`
            : `${summary.count} foto baru berhasil ditambahkan ke galeri & tersimpan di browser.`
          : `${summary.count} foto berhasil ditambahkan ke sesi ini.`,
        isError: false,
      });
    } catch (err) {
      setStatusMsg({
        text: err instanceof Error ? `Gagal menyimpan foto: ${err.message}` : 'Gagal menyimpan foto.',
        isError: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <section
      id="photoUploadPanel"
      className="card upload-panel"
      aria-labelledby="uploadPanelTitle"
    >
      <div className="upload-panel-header">
        <div>
          <h3 id="uploadPanelTitle" className="card-title" style={{ marginBottom: '4px' }}>
            Upload &amp; Kelola Foto Dokumentasi
          </h3>
          <p className="upload-panel-sub">
            {isCloudStorage
              ? 'Tambahkan foto baru dari perangkat atau ganti foto bawaan. File gambar diunggah ke Supabase Storage dan metadata galeri tersimpan di database Supabase.'
              : 'Tambahkan foto baru dari perangkat atau ganti foto bawaan. Foto disimpan di penyimpanan lokal browser (IndexedDB) pada alamat web ini agar tetap tampil saat halaman dimuat ulang.'}
          </p>
        </div>
        <button
          id="closePhotoUploadBtn"
          className="btn-icon"
          type="button"
          aria-label="Tutup panel upload foto"
          onClick={onClose}
        >
          <X className="icon" aria-hidden="true" />
        </button>
      </div>

      <div className="upload-mode-bar" role="group" aria-label="Mode unggah foto">
        <button
          ref={addModeBtnRef}
          id="uploadModeAddBtn"
          className={`chip-btn${uploadMode === 'add' ? ' is-active' : ''}`}
          type="button"
          onClick={() => handleModeSwitch('add')}
        >
          Tambah Foto Baru
        </button>
        <button
          id="uploadModeReplaceBtn"
          className={`chip-btn${uploadMode === 'replace' ? ' is-active' : ''}`}
          type="button"
          onClick={() => handleModeSwitch('replace')}
        >
          Ganti Foto Bawaan
        </button>
      </div>

      <form id="photoUploadForm" className="upload-form" noValidate onSubmit={handleSubmit}>
        {uploadMode === 'replace' && (
          <div id="uploadTargetSlotWrap" className="upload-field-full">
            <label className="field-label" htmlFor="uploadTargetPhotoSelect">
              Pilih Slot Foto Bawaan yang Ingin Diganti
            </label>
            <select
              id="uploadTargetPhotoSelect"
              className="select-control w-full"
              value={slotId}
              onChange={(e) => setSlotId(e.target.value)}
            >
              {basePhotos.map((item, idx) => (
                <option key={item.id} value={item.id}>
                  #{String(idx + 1).padStart(2, '0')} — {item.judul} ({item.kategori})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="upload-field-full">
          <label className="field-label" htmlFor="photoFileInput">
            File Foto Dokumentasi
          </label>
          <div
            id="photoDropzone"
            className={`upload-dropzone${dragOver ? ' is-drag-over' : ''}`}
            tabIndex={0}
            role="button"
            aria-label="Pilih atau seret file foto dokumentasi ke sini"
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer?.files?.length) {
                handleFilesSelected(e.dataTransfer.files);
              }
            }}
          >
            <input
              ref={fileInputRef}
              id="photoFileInput"
              className="sr-only-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              multiple={uploadMode === 'add'}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <Upload className="icon icon-lg" aria-hidden="true" />
            <div className="upload-dropzone-copy">
              <strong id="photoDropzoneHeading">
                {uploadMode === 'replace'
                  ? 'Pilih 1 foto pengganti untuk slot yang dipilih'
                  : 'Pilih satu atau beberapa foto dari perangkat'}
              </strong>
              <span id="photoDropzoneHint">
                {uploadMode === 'replace'
                  ? 'Foto baru akan menggantikan tampilan foto bawaan yang dipilih'
                  : 'Seret & lepas ke sini — mendukung JPG, PNG, WebP, GIF, AVIF (maks. 25 MB/foto)'}
              </span>
            </div>
          </div>

          {queued.length > 0 && (
            <div id="photoPreviewStrip" className="upload-preview-grid">
              {queued.map((item, idx) => (
                <div key={`${item.file.name}-${idx}`} className="upload-preview-item">
                  <img src={item.previewUrl} alt={`Pratinjau ${item.file.name}`} />
                  <div className="upload-preview-meta">
                    <span title={item.file.name}>{item.file.name}</span>
                    <span className="mono">{formatBytes(item.file.size)}</span>
                  </div>
                  <button
                    type="button"
                    className="upload-preview-remove"
                    aria-label={`Hapus ${item.file.name}`}
                    onClick={() => removeQueuedIndex(idx)}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="upload-fields-grid">
          <div>
            <label className="field-label" htmlFor="uploadPhotoCategory">
              Kategori Dokumentasi
            </label>
            <select
              id="uploadPhotoCategory"
              className="select-control w-full"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="uploadPhotoIntern">
              Peserta Dokumentasi
            </label>
            <select
              id="uploadPhotoIntern"
              className="select-control w-full"
              value={peserta}
              onChange={(e) => setPeserta(e.target.value)}
            >
              <option value="Muhammad Rochimuloh">Muhammad Rochimuloh</option>
              <option value="Shabrina">Shabrina</option>
              <option value="Muhammad Rochimuloh & Shabrina">
                Muhammad Rochimuloh &amp; Shabrina
              </option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="uploadPhotoTitle">
              Judul Foto
            </label>
            <input
              id="uploadPhotoTitle"
              className="search-input"
              style={{ paddingLeft: '12px' }}
              type="text"
              maxLength={120}
              placeholder="Kosongkan untuk memakai nama file otomatis"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="uploadPhotoDate">
              Tanggal Kegiatan
            </label>
            <input
              id="uploadPhotoDate"
              className="search-input"
              style={{ paddingLeft: '12px' }}
              type="text"
              maxLength={40}
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </div>
        </div>

        <div className="upload-field-full">
          <label className="field-label" htmlFor="uploadPhotoCaption">
            Keterangan / Deskripsi Foto
          </label>
          <textarea
            id="uploadPhotoCaption"
            className="upload-textarea"
            rows={2}
            maxLength={320}
            placeholder="Contoh: Foto pelaksanaan layanan administrasi perpanjangan makam di loket UP PMPTSP Kelurahan Bintaro."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div className="upload-actions-row">
          <div className="upload-actions-left">
            <button
              id="saveUploadedPhotosBtn"
              className="btn btn-primary"
              type="submit"
              disabled={isSubmitting}
            >
              <Upload className="icon icon-sm" aria-hidden="true" />
              <span id="saveUploadedPhotosLabel">
                {isSubmitting
                  ? 'Menyimpan...'
                  : uploadMode === 'replace'
                    ? 'Ganti Foto Terpilih'
                    : 'Simpan Foto ke Galeri'}
              </span>
            </button>
            {queued.length > 0 && !isSubmitting && (
              <button
                id="clearUploadQueueBtn"
                className="btn btn-secondary"
                type="button"
                onClick={clearQueue}
              >
                Batal Pilih File
              </button>
            )}
          </div>

          {localPhotoCount > 0 && (
            <button
              id="resetAllGalleryUploadsBtn"
              className="chip-btn chip-danger"
              type="button"
              disabled={isSubmitting}
              onClick={async () => {
                setIsSubmitting(true);
                try {
                  await onResetAll();
                  setStatusMsg({
                    text: isCloudStorage
                      ? 'Semua foto unggahan & penggantian telah dihapus dari Supabase. Galeri kembali ke set foto bawaan.'
                      : 'Semua foto unggahan & penggantian lokal telah dihapus. Galeri kembali ke set foto bawaan.',
                    isError: false,
                  });
                } catch (err) {
                  setStatusMsg({
                    text:
                      err instanceof Error
                        ? `Gagal mereset foto galeri: ${err.message}`
                        : 'Gagal mereset foto galeri.',
                    isError: true,
                  });
                } finally {
                  setIsSubmitting(false);
                }
              }}
            >
              <RotateCcw className="icon icon-sm" aria-hidden="true" />
              <span>Hapus Semua Foto Unggahan ({localPhotoCount})</span>
            </button>
          )}
        </div>

        {statusMsg && (
          <p
            id="photoUploadStatus"
            className={`upload-status${statusMsg.isError ? ' is-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {statusMsg.text}
          </p>
        )}
      </form>
    </section>
  );
}
