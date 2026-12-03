import { useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PhotoDocItem } from '../types/report';
import { useModalDialog } from '../hooks/useModalDialog';

interface LightboxModalProps {
  items: PhotoDocItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const total = items.length;
  const isOpen = activeIndex !== null && total > 0 && activeIndex >= 0 && activeIndex < total;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen || activeIndex === null) return;
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + total) % total);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % total);
      }
    },
    [isOpen, activeIndex, total, onChangeIndex]
  );

  useModalDialog({
    isOpen,
    dialogRef,
    initialFocusRef: closeBtnRef,
    onClose,
    onKeyDown: handleKeyDown,
  });

  if (!isOpen || activeIndex === null) return null;

  const item = items[activeIndex];

  return (
    <div
      id="lightboxModal"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightboxTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="modal-dialog lightbox-dialog" tabIndex={-1}>
        <div className="modal-header">
          <div className="modal-header-main">
            <span className="unit-badge unit-kelurahan" id="lightboxCategory">
              {item.kategori}
            </span>
            <h3 className="modal-title" id="lightboxTitle">
              {item.judul}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            id="lightboxCloseBtn"
            className="btn-icon"
            type="button"
            aria-label="Tutup lightbox"
            onClick={onClose}
          >
            <X className="icon" aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <img
            id="lightboxImage"
            className="lightbox-image"
            src={item.file}
            alt={item.judul}
          />
          <p id="lightboxCaption" className="lightbox-caption">
            {item.caption}
          </p>
          <p id="lightboxMeta" className="mono lightbox-meta">
            {item.id.startsWith('projek-') && item.tanggal
              ? `${item.tanggal} · Peserta: ${item.peserta}`
              : `Peserta: ${item.peserta}`}
          </p>
        </div>

        <div className="modal-footer">
          <span className="mono modal-footer-meta" id="lightboxCounter">
            {activeIndex + 1} / {total}
          </span>
          <div className="flex gap-2">
            <button
              id="lightboxPrevBtn"
              className="btn btn-secondary"
              type="button"
              onClick={() => onChangeIndex((activeIndex - 1 + total) % total)}
            >
              <ChevronLeft className="icon icon-sm" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <button
              id="lightboxNextBtn"
              className="btn btn-primary"
              type="button"
              onClick={() => onChangeIndex((activeIndex + 1) % total)}
            >
              <span>Berikutnya</span>
              <ChevronRight className="icon icon-sm" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
