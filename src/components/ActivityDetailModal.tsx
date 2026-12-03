import { useRef } from 'react';
import { X } from 'lucide-react';
import type { JournalEntry } from '../types/report';
import { useModalDialog } from '../hooks/useModalDialog';
import { unitClassName } from '../utils/format';

interface ActivityDetailModalProps {
  entry: JournalEntry | null;
  relatedEntries?: JournalEntry[];
  onSelectEntry?: (entry: JournalEntry) => void;
  onClose: () => void;
}

export function ActivityDetailModal({
  entry,
  relatedEntries,
  onSelectEntry,
  onClose,
}: ActivityDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useModalDialog({
    isOpen: Boolean(entry),
    dialogRef,
    initialFocusRef: closeBtnRef,
    onClose,
  });

  if (!entry) return null;

  const hasMultipleOnDate = Boolean(relatedEntries && relatedEntries.length > 1 && onSelectEntry);

  return (
    <div
      id="activityDetailModal"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="modal-dialog" tabIndex={-1}>
        <div className="modal-header">
          <div className="modal-header-main">
            <span className={`unit-badge ${unitClassName(entry.unit)}`} id="detailUnitBadge">
              {entry.unit}
            </span>
            <h3 className="modal-title" id="detailTitle">
              {entry.aktivitas}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            id="detailCloseBtn"
            className="btn-icon"
            type="button"
            aria-label="Tutup detail aktivitas"
            onClick={onClose}
          >
            <X className="icon" aria-hidden="true" />
          </button>
        </div>

        {hasMultipleOnDate && relatedEntries && onSelectEntry && (
          <div
            className="modal-entry-switcher"
            role="tablist"
            aria-label={`Pilih entri kegiatan pada ${entry.tanggalLabel}`}
          >
            {relatedEntries.map((item) => {
              const active = item.id === entry.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`modal-entry-tab${active ? ' is-active' : ''}`}
                  onClick={() => onSelectEntry(item)}
                >
                  {item.peserta} · {item.unit}
                </button>
              );
            })}
          </div>
        )}

        <div className="modal-body" id="detailBody">
          <div className="modal-meta-grid">
            <div>
              <span className="meta-item-label">Tanggal &amp; Hari</span>
              <p className="meta-item-value">
                {entry.hari}, {entry.tanggalLabel}
              </p>
            </div>
            <div>
              <span className="meta-item-label">Pelaksana</span>
              <p className="meta-item-value">{entry.peserta}</p>
            </div>
            <div>
              <span className="meta-item-label">Divisi / Bagian</span>
              <p className="meta-item-value">{entry.divisi || entry.unit}</p>
            </div>
            <div>
              <span className="meta-item-label">Pembimbing Industri</span>
              <p className="meta-item-value">{entry.pembimbing || 'Fauzi Bimo Nugroho'}</p>
            </div>
            <div>
              <span className="meta-item-label">Lokasi Kerja</span>
              <p className="meta-item-value">{entry.lokasi}</p>
            </div>
            <div>
              <span className="meta-item-label">Jam Operasional</span>
              <p className="meta-item-value mono">{entry.jam}</p>
            </div>
          </div>

          <div className="modal-section">
            <span className="meta-item-label">Deskripsi Kegiatan</span>
            <p className="modal-desc">{entry.deskripsi}</p>
          </div>

          <div className="activity-result-box">
            <span className="meta-item-label modal-result-label">Hasil Nyata / Output</span>
            <p className="modal-result-text">{entry.hasil}</p>
          </div>
        </div>

        <div className="modal-footer">
          <span className="mono modal-footer-meta" id="detailDateFooter">
            {entry.hari}, {entry.tanggalLabel}
          </span>
          <button
            id="detailDoneBtn"
            className="btn btn-primary"
            type="button"
            onClick={onClose}
          >
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
}
