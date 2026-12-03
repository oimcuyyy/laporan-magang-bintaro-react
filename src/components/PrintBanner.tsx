import type { SiteImagesMap } from '../types/report';
import { handleImageFallback } from '../utils/format';

interface PrintBannerProps {
  siteImages?: SiteImagesMap;
}

export function PrintBanner({ siteImages }: PrintBannerProps) {
  return (
    <header className="print-report-banner" aria-hidden="true">
      <div className="print-banner-logos">
        <img
          src={siteImages?.['logo-jayaraya'] || 'assets/images/logo-jayaraya.png'}
          alt="Logo DKI Jakarta"
          width={44}
          height={44}
          onError={(e) => handleImageFallback(e, 'assets/images/logo-jayaraya.png')}
        />
        <img
          src={siteImages?.['logo-smkn20'] || 'assets/images/logo-smkn20.png'}
          alt="Logo SMKN 20 Jakarta"
          width={44}
          height={44}
          onError={(e) => handleImageFallback(e, 'assets/images/logo-smkn20.png')}
        />
      </div>
      <div className="print-banner-meta">
        <span className="print-banner-kicker">
          LAPORAN PRAKTIK KERJA LAPANGAN (PKL) · SMK NEGERI 20 JAKARTA
        </span>
        <strong>Kantor Kelurahan Bintaro — Kecamatan Pesanggrahan, Jakarta Selatan</strong>
        <span>
          Periode: 1 Oktober – 30 November 2026 · Kompetensi Keahlian Rekayasa Perangkat Lunak (XI RPL)
        </span>
      </div>
    </header>
  );
}
