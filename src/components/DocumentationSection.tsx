import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Upload } from 'lucide-react';
import type { PhotoDocItem } from '../types/report';
import type { StoredPhotoRecord } from '../utils/mediaStore';
import {
  getPhotoObjectPosition,
  handleImageFallback,
  isFeaturedGalleryCard,
  prefersReducedMotion,
} from '../utils/format';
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
  effectiveItems: PhotoDocItem[];
  localPhotoCount: number;
  isCloudStorage?: boolean;
  onAddPhotos: (records: StoredPhotoRecord[]) => Promise<{ count: number; allPersisted: boolean }>;
  onReplaceSlot: (record: StoredPhotoRecord) => Promise<{ persisted: boolean }>;
  onDeleteUploaded: (id: string) => Promise<void>;
  onRestoreSlot: (slotId: string) => Promise<void>;
  onResetAllPhotos: () => Promise<void>;
  onOpenLightbox: (items: PhotoDocItem[], index: number, triggerEl?: HTMLElement | null) => void;
}

export function DocumentationSection({
  basePhotos,
  effectiveItems,
  localPhotoCount,
  isCloudStorage = false,
  onAddPhotos,
  onReplaceSlot,
  onDeleteUploaded,
  onRestoreSlot,
  onResetAllPhotos,
  onOpenLightbox,
}: DocumentationSectionProps) {
  const [galleryCategory, setGalleryCategory] = useState<string>('Semua');
  const [uploadPanelOpen, setUploadPanelOpen] = useState(false);

  const galleryRef = useRef<HTMLDivElement>(null);
  const galleryChangedRef = useRef(false);

  const availableCategories = useMemo(() => {
    const present = new Set(effectiveItems.map((item) => item.kategori));
    return GALLERY_CATEGORIES.filter((cat) => cat === 'Semua' || present.has(cat));
  }, [effectiveItems]);

  const activeCategory = availableCategories.includes(
    galleryCategory as (typeof GALLERY_CATEGORIES)[number]
  )
    ? galleryCategory
    : 'Semua';

  const filteredPhotos = useMemo(() => {
    return effectiveItems.filter(
      (p) => activeCategory === 'Semua' || p.kategori === activeCategory
    );
  }, [effectiveItems, activeCategory]);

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

  return (
    <section id="dokumentasi" className="section" aria-labelledby="headingDokumentasi">
      <div className="container">
        <header className="section-header">
          <h2 id="headingDokumentasi" className="section-title">
            Dokumentasi Kegiatan
          </h2>
          <p className="section-desc">
            Galeri dokumentasi foto pelaksanaan magang lengkap dengan filter kategori, keterangan
            aktivitas, serta fitur tambah dan ganti foto kegiatan.
          </p>
        </header>

        {/* Category Filter Gallery */}
        <div className="gallery-toolbar">
          <div
            id="galleryCategoryFilters"
            className="filter-group"
            role="group"
            aria-label="Filter kategori foto dokumentasi"
          >
            {availableCategories.map((cat) => (
              <button
                key={cat}
                className={`chip-btn${activeCategory === cat ? ' is-active' : ''}`}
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
              const isFeatured = isFeaturedGalleryCard(idx, filteredPhotos.length, activeCategory);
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
                      style={{ objectPosition: getPhotoObjectPosition(photo.id) }}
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
                    <p className="photo-participant">Peserta: {photo.peserta}</p>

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
