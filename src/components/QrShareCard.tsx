import { useMemo, useState } from 'react';
import { buildQRCodeGeometry } from '../utils/qrcode';

const DEFAULT_QR_URL = 'https://oimcuyyy.github.io/laporan-magang-bintaro/';

export function QrShareCard() {
  const [draftUrl, setDraftUrl] = useState(DEFAULT_QR_URL);
  const [activeUrl, setActiveUrl] = useState(DEFAULT_QR_URL);
  const [captionText, setCaptionText] = useState('Scan untuk akses online');

  const qrGeom = useMemo(
    () => buildQRCodeGeometry(activeUrl, `QR Code ${activeUrl}`),
    [activeUrl]
  );

  const handleUpdateQr = () => {
    const clean = draftUrl.trim() || DEFAULT_QR_URL;
    setActiveUrl(clean);
    setCaptionText(`Scan QR untuk ${clean.replace(/^https?:\/\//, '').slice(0, 28)}`);
  };

  return (
    <aside className="card share-card" aria-label="QR Code dan tautan publikasi website">
      <div>
        <h3 className="card-title">Akses Cepat &amp; QR Code Publikasi Website</h3>
        <p className="section-desc" style={{ marginBottom: '16px' }}>
          Pindai QR Code untuk membuka halaman laporan ini di ponsel, atau ubah tautan di bawah
          dengan alamat GitHub Pages saat publikasi online.
        </p>

        <div
          className="share-url-controls flex flex-wrap gap-[10px] items-end"
        >
          <div style={{ flex: '1 1 280px' }}>
            <label className="field-label" htmlFor="qrUrlInput">
              URL Website Laporan (untuk QR Code)
            </label>
            <input
              id="qrUrlInput"
              className="search-input"
              style={{ paddingLeft: '12px' }}
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
            />
          </div>
          <button
            id="updateQrBtn"
            className="btn btn-primary"
            type="button"
            onClick={handleUpdateQr}
          >
            Perbarui QR Code
          </button>
        </div>

        <p id="qrPrintUrl" className="print-only-url mono">
          Tautan Publikasi: {activeUrl}
        </p>
      </div>

      <div className="qr-box">
        <div id="qrCodeMount">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${qrGeom.dim} ${qrGeom.dim}`}
            role="img"
            aria-label={qrGeom.ariaLabel}
          >
            <rect width="100%" height="100%" fill="#ffffff" />
            <path d={qrGeom.pathD} fill="#0f172a" />
          </svg>
        </div>
        <span className="qr-caption" id="qrCaptionText">
          {captionText}
        </span>
      </div>
    </aside>
  );
}
