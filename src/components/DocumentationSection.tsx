import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { RotateCcw, Upload } from 'lucide-react';
import type { PhotoDocItem, VideoDocInfo } from '../types/report';
import type { LocalVideoEntry } from '../hooks/useLocalMedia';
import {
  formatBytes,
  validateMediaFile,
  deriveTitleFromFileName,
  type StoredPhotoRecord,
  type StoredVideoRecord,
} from '../utils/mediaStore';
import { handleImageFallback, parseYoutubeEmbedUrl, prefersReducedMotion } from '../utils/format';
import { PhotoUploadPanel } from './PhotoUploadPanel';

const GALLERY_CATEGORIES = [
  'Semua',
  'Lingkungan Kerja',
  'Aktivitas Pekerjaan',
  'Briefing & Diskusi',
  'Proses Pengerjaan Proyek',
  'Hasil Kerja',
] as const;

interface DocumentationSectionProps {
  basePhotos: PhotoDocItem[];
  baseVideo: VideoDocInfo;
  effectiveItems: PhotoDocItem[];
  uploadedVideo: LocalVideoEntry | null;
  localPhotoCount: number;
  isCloudStorage?: boolean;
  onAddPhotos: (records: StoredPhotoRecord[]) => Promise<{ count: number; allPersisted: boolean }>;
  onReplaceSlot: (record: StoredPhotoRecord) => Promise<{ persisted: boolean }>;
  onDeleteUploaded: (id: string) => Promise<void>;
  onRestoreSlot: (slotId: string) => Promise<void>;
  onResetAllPhotos: () => Promise<void>;
  onUploadVideo: (
    record: Omit<StoredVideoRecord, 'id'>
  ) => Promise<{ persisted: boolean; record: StoredVideoRecord }>;
  onResetVideo: () => Promise<void>;
  onOpenLightbox: (items: PhotoDocItem[], index: number, triggerEl?: HTMLElement | null) => void;
}

export function DocumentationSection({
  basePhotos,
  baseVideo,
  effectiveItems,
  uploadedVideo,
  localPhotoCount,
  isCloudStorage = false,
  onAddPhotos,
  onReplaceSlot,
  onDeleteUploaded,
  onRestoreSlot,
  onResetAllPhotos,
  onUploadVideo,
  onResetVideo,
  onOpenLightbox,
}: DocumentationSectionProps) {
  const [galleryCategory, setGalleryCategory] = useState<string>('Semua');
  const [uploadPanelOpen, setUploadPanelOpen] = useState(false);

  const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
  const [youtubeEmbedSrc, setYoutubeEmbedSrc] = useState<string | null>(null);
  const [videoDragOver, setVideoDragOver] = useState(false);
  const [videoStatus, setVideoStatus] = useState<{ text: string; isError: boolean } | null>(null);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const galleryChangedRef = useRef(false);

  const filteredPhotos = useMemo(() => {
    return effectiveItems.filter(
      (p) => galleryCategory === 'Semua' || p.kategori === galleryCategory
    );
  }, [effectiveItems, galleryCategory]);

  const galleryKey = `${galleryCategory}-${filteredPhotos.map((p) => `${p.id}:${p.file}`).join('|')}`;

  // Parallax media images + graceful enter transition when filtering/uploading photos
  useGSAP(
    () => {
      const root = galleryRef.current;
      if (!root) return;
      ScrollTrigger.refresh();

      if (prefersReducedMotion()) return;

      root.querySelectorAll<HTMLElement>('.photo-card').forEach((card) => {
        const img = card.querySelector('.parallax-media-img');
        if (!img) return;
        gsap.fromTo(
          img,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      if (galleryChangedRef.current) {
        const cards = root.querySelectorAll('.photo-card');
        if (cards.length) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              stagger: 0.05,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              overwrite: true,
            }
          );
        }
      }
    },
    { scope: galleryRef, dependencies: [galleryKey], revertOnUpdate: true }
  );

  const handleVideoFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const file = files[0];
    const check = validateMediaFile(file, 'video');
    if (!check.ok) {
      setVideoStatus({ text: check.error, isError: true });
      return;
    }

    const res = await onUploadVideo({
      blob: file,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      judul: deriveTitleFromFileName(file.name),
      createdAt: Date.now(),
    });
    setYoutubeEmbedSrc(null);
    setVideoStatus({
      text: res.persisted
        ? `Video "${file.name}" (${formatBytes(file.size)}) berhasil diunggah dan tersimpan di browser.`
        : 'Video berhasil dimuat untuk sesi ini (penyimpanan browser dibatasi).',
      isError: false,
    });
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const applyYoutube = () => {
    const embed = parseYoutubeEmbedUrl(youtubeUrlInput);
    if (!embed) {
      setVideoStatus({
        text: 'Tautan YouTube tidak valid. Gunakan format https://www.youtube.com/watch?v=... atau youtu.be/...',
        isError: true,
      });
      return;
    }
    setYoutubeEmbedSrc(embed);
    setVideoStatus({ text: 'Memutar video dari tautan YouTube.', isError: false });
  };

  const handleResetVideo = async () => {
    setYoutubeEmbedSrc(null);
    setYoutubeUrlInput('');
    await onResetVideo();
    setVideoStatus({ text: 'Pemutar dikembalikan ke video dokumentasi bawaan.', isError: false });
  };

  const activeVideoBadge = uploadedVideo
    ? `Video Unggahan (${formatBytes(uploadedVideo.record.fileSize)})`
    : `Video Dokumentasi (${baseVideo.durasi})`;

  const activeVideoTitle = uploadedVideo ? uploadedVideo.record.judul : baseVideo.judul;
  const activeVideoDesc = uploadedVideo
    ? `File lokal: ${uploadedVideo.record.fileName} — tersimpan di browser pada perangkat ini.`
    : baseVideo.deskripsi;

  return (
    <section id="dokumentasi" className="section" aria-labelledby="headingDokumentasi">
      <div className="container">
        <header className="section-header">
          <h2 id="headingDokumentasi" className="section-title">
            Dokumentasi Kegiatan
          </h2>
          <p className="section-desc">
            Galeri bukti pelaksanaan magang berupa 1 video highlight dan 11 foto kegiatan lengkap
            dengan keterangan aktivitas.
          </p>
        </header>

        {/* Video Highlight Showcase */}
        <article className="card video-showcase">
          <div className="video-player-frame" id="videoFrameWrap">
            {youtubeEmbedSrc ? (
              <iframe
                src={youtubeEmbedSrc}
                title="Video Dokumentasi Magang YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : uploadedVideo ? (
              <video key={uploadedVideo.objectUrl} src={uploadedVideo.objectUrl} controls preload="metadata">
                Browser Anda tidak mendukung pemutar video HTML5.
              </video>
            ) : (
              <video id="localDocVideo" controls preload="metadata" poster={baseVideo.poster}>
                <source src={baseVideo.fileLokal} type="video/mp4" />
                Browser Anda tidak mendukung pemutar video HTML5.
              </video>
            )}
          </div>

          <div>
            <span
              className="unit-badge unit-kelurahan"
              id="videoBadgeLabel"
              style={{ marginBottom: '10px' }}
            >
              {activeVideoBadge}
            </span>
            <h3 className="card-title" id="videoTitle">
              {activeVideoTitle}
            </h3>
            <p className="photo-desc" id="videoDesc">
              {activeVideoDesc}
            </p>

            <div className="video-source-box">
              <div className="upload-video-block">
                <label className="field-label" htmlFor="videoFileInput">
                  Upload Video Dokumentasi Langsung (.mp4 / .webm / .mov)
                </label>
                <div
                  id="videoDropzone"
                  className={`upload-dropzone upload-dropzone-compact${
                    videoDragOver ? ' is-drag-over' : ''
                  }`}
                  tabIndex={0}
                  role="button"
                  aria-label="Pilih atau seret file video dokumentasi ke sini"
                  onClick={() => videoInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      videoInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setVideoDragOver(true);
                  }}
                  onDragLeave={() => setVideoDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setVideoDragOver(false);
                    if (e.dataTransfer?.files?.length) {
                      void handleVideoFiles(e.dataTransfer.files);
                    }
                  }}
                >
                  <input
                    ref={videoInputRef}
                    id="videoFileInput"
                    className="sr-only-file"
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogv,.mov"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => void handleVideoFiles(e.target.files)}
                  />
                  <Upload className="icon" aria-hidden="true" />
                  <div className="upload-dropzone-copy">
                    <strong>Pilih Video dari Perangkat</strong>
                    <span>
                      Seret &amp; lepas file video ke sini (maks. 250 MB, tersimpan otomatis di
                      browser)
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="youtubeEmbedInput">
                  Atau Putar Tautan Video YouTube
                </label>
                <div className="video-url-row">
                  <input
                    id="youtubeEmbedInput"
                    className="search-input"
                    style={{ paddingLeft: '12px', flex: '1 1 180px' }}
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeUrlInput}
                    onChange={(e) => setYoutubeUrlInput(e.target.value)}
                  />
                  <button
                    id="applyYoutubeBtn"
                    className="btn btn-secondary"
                    type="button"
                    onClick={applyYoutube}
                  >
                    Muat Video
                  </button>
                </div>
              </div>

              {videoStatus && (
                <p
                  id="videoSourceStatus"
                  className={`upload-status${videoStatus.isError ? ' is-error' : ''}`}
                  role="status"
                  aria-live="polite"
                >
                  {videoStatus.text}
                </p>
              )}

              {(uploadedVideo || youtubeEmbedSrc) && (
                <button
                  id="resetLocalVideoBtn"
                  className="chip-btn"
                  type="button"
                  onClick={() => void handleResetVideo()}
                >
                  <RotateCcw className="icon icon-sm" aria-hidden="true" />
                  <span>Kembali ke Video Bawaan (.mp4)</span>
                </button>
              )}
            </div>
          </div>
        </article>

        {/* Category Filter Gallery */}
        <div className="gallery-toolbar">
          <div
            id="galleryCategoryFilters"
            className="filter-group"
            role="group"
            aria-label="Filter kategori foto dokumentasi"
          >
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`chip-btn${galleryCategory === cat ? ' is-active' : ''}`}
                type="button"
                onClick={() => {
                  galleryChangedRef.current = true;
                  setGalleryCategory(cat);
                }}
              >
                {cat === 'Semua' ? 'Semua Foto' : cat}
              </button>
            ))}
          </div>

          <div className="gallery-toolbar-actions">
            <span
              className="mono"
              style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}
              id="galleryCountLabel"
            >
              {localPhotoCount
                ? `${filteredPhotos.length} foto ditampilkan (${localPhotoCount} ${isCloudStorage ? 'diubah/diunggah' : 'lokal'})`
                : `${filteredPhotos.length} foto ditampilkan`}
            </span>
            <button
              id="togglePhotoUploadBtn"
              className="btn btn-primary btn-sm"
              type="button"
              aria-expanded={uploadPanelOpen}
              aria-controls="photoUploadPanel"
              onClick={() => {
                setUploadPanelOpen((prev) => !prev);
                ScrollTrigger.refresh();
              }}
            >
              <Upload className="icon icon-sm" aria-hidden="true" />
              <span>Upload / Ganti Foto</span>
            </button>
          </div>
        </div>

        {/* Inline Photo Upload & Replace Panel */}
        <PhotoUploadPanel
          isOpen={uploadPanelOpen}
          isCloudStorage={isCloudStorage}
          onClose={() => {
            setUploadPanelOpen(false);
            ScrollTrigger.refresh();
          }}
          basePhotos={basePhotos}
          localPhotoCount={localPhotoCount}
          onAddPhotos={async (records) => {
            galleryChangedRef.current = true;
            return onAddPhotos(records);
          }}
          onReplaceSlot={async (rec) => {
            galleryChangedRef.current = true;
            return onReplaceSlot(rec);
          }}
          onResetAll={async () => {
            galleryChangedRef.current = true;
            await onResetAllPhotos();
          }}
        />

        {/* Featured + Grid Gallery */}
        <div ref={galleryRef} id="galleryGridRoot" className="gallery-grid">
          {filteredPhotos.length === 0 ? (
            <div className="card empty-state col-span-full">
              <h3>Belum Ada Foto pada Kategori Ini</h3>
              <p>
                Pilih kategori lain atau klik tombol &quot;Upload / Ganti Foto&quot; untuk
                menambahkan foto baru.
              </p>
            </div>
          ) : (
            filteredPhotos.map((photo, idx) => {
              const isFeatured = idx === 0 && galleryCategory === 'Semua';
              return (
                <figure
                  key={photo.id}
                  className={`card photo-card reveal-card${
                    isFeatured ? ' photo-card-featured' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="photo-trigger"
                    aria-label={`Perbesar foto: ${photo.judul}`}
                    onClick={(e) => onOpenLightbox(filteredPhotos, idx, e.currentTarget)}
                  >
                    <img
                      className="parallax-media-img"
                      src={photo.file}
                      alt={photo.judul}
                      onError={(e) => {
                        const fallback = basePhotos.find((item) => item.id === photo.id)?.file;
                        if (fallback && fallback !== photo.file) {
                          handleImageFallback(e, fallback);
                        }
                      }}
                    />
                  </button>

                  <figcaption className="photo-caption-body">
                    <div className="photo-meta-row">
                      <span className="photo-category">{photo.kategori}</span>
                      <span className="mono">{photo.tanggal}</span>
                    </div>
                    <h3 className="photo-title">{photo.judul}</h3>
                    <p className="photo-desc">{photo.caption}</p>

                    {photo.isUploaded && (
                      <div className="photo-card-footer btn-print-hide">
                        <span className="photo-local-badge">
                          {isCloudStorage ? 'Foto Unggahan · Supabase' : 'Foto Unggahan'}
                        </span>
                        <button
                          type="button"
                          className="photo-action-btn is-delete"
                          aria-label={`Hapus foto ${photo.judul}`}
                          onClick={() => {
                            galleryChangedRef.current = true;
                            void onDeleteUploaded(photo.id);
                          }}
                        >
                          Hapus Foto
                        </button>
                      </div>
                    )}

                    {!photo.isUploaded && photo.isReplaced && (
                      <div className="photo-card-footer btn-print-hide">
                        <span className="photo-local-badge">
                          {isCloudStorage ? 'Diganti · Supabase' : 'Diganti Lokal'}
                        </span>
                        <button
                          type="button"
                          className="photo-action-btn"
                          aria-label={`Kembalikan foto asli ${photo.judul}`}
                          onClick={() => {
                            galleryChangedRef.current = true;
                            void onRestoreSlot(photo.id);
                          }}
                        >
                          Kembalikan Asli
                        </button>
                      </div>
                    )}
                  </figcaption>
                </figure>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
