import type { SiteImagesMap } from '../types/report';
import { handleImageFallback } from '../utils/format';

interface FooterProps {
  siteImages?: SiteImagesMap;
}

export function Footer({ siteImages }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="flex items-center gap-[10px] mb-[10px]">
              <img
                src={siteImages?.['logo-jayaraya'] || 'assets/images/logo-jayaraya.png'}
                alt="Logo DKI Jakarta"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
                onError={(e) => handleImageFallback(e, 'assets/images/logo-jayaraya.png')}
              />
              <img
                src={siteImages?.['logo-smkn20'] || 'assets/images/logo-smkn20.png'}
                alt="Logo SMKN 20 Jakarta"
                width={30}
                height={30}
                className="w-[30px] h-[30px] object-contain"
                onError={(e) => handleImageFallback(e, 'assets/images/logo-smkn20.png')}
              />
              <strong style={{ fontSize: 'var(--text-base)' }}>
                Laporan Magang Kelurahan Bintaro
              </strong>
            </div>
            <p className="section-desc" style={{ fontSize: 'var(--text-sm)' }}>
              Disusun oleh Muhammad Rochimuloh (NIS 14450) dan Shabrina (NIS 14452), Kelas XI
              Rekayasa Perangkat Lunak, SMK Negeri 20 Jakarta.
            </p>
          </div>

          <div className="footer-nav-col">
            <strong style={{ fontSize: 'var(--text-sm)' }}>Navigasi Laporan</strong>
            <ul className="footer-links">
              <li>
                <a href="#biodata">Biodata Perusahaan</a>
              </li>
              <li>
                <a href="#daily-activity">Daily Activity (Jurnal Kegiatan)</a>
              </li>
              <li>
                <a href="#hasil-projek">Hasil Projek Selama Magang</a>
              </li>
              <li>
                <a href="#dokumentasi">Dokumentasi Foto</a>
              </li>
              <li>
                <a href="#tentang-kami">Tentang Kami (Profil Siswa)</a>
              </li>
            </ul>
          </div>

          <div>
            <strong style={{ fontSize: 'var(--text-sm)' }}>Kontak Instansi Mitra</strong>
            <ul className="footer-links">
              <li>Jl. RC. Veteran No. 1, Bintaro, Jakarta Selatan</li>
              <li>
                <a href="tel:0217352210">(021) 7352210</a>
              </li>
              <li>
                <a href="mailto:kelurahan.bintaro@jakarta.go.id">
                  kelurahan.bintaro@jakarta.go.id
                </a>
              </li>
              <li>
                <a
                  href="https://jakevo.jakarta.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Portal JAKEVO DKI Jakarta
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>Laporan Praktik Kerja Lapangan 1 Oktober - 30 November 2026.</span>
          <span>Dibangun dengan React, TypeScript, Tailwind CSS v4, dan GSAP.</span>
        </div>
      </div>
    </footer>
  );
}
