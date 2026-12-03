import { CheckCircle2, Maximize2 } from 'lucide-react';
import type { InternshipProjectItem, PhotoDocItem, SiteImagesMap } from '../types/report';
import { handleImageFallback } from '../utils/format';

export const INTERNSHIP_PROJECTS: InternshipProjectItem[] = [
  {
    id: 'projek-1',
    imageKey: 'projek-laporan-pegawai',
    fallbackImage: 'assets/images/projek-laporan-pegawai.jpg',
    imageAlt:
      'Antarmuka Sistem Informasi Pelaporan Tugas dan Rekapitulasi Laporan Pegawai Kantor Kelurahan Bintaro',
    browserLabel: 'Laporan Pegawai • Kelurahan Bintaro',
    badgeText: 'Aplikasi Pelaporan Internal',
    badgeClass: 'unit-ptsp',
    tanggal: 'Oktober - November 2026',
    pembuat: 'Muhammad Rochimuloh',
    judul: 'Web Laporan & Monitoring Pelayanan Pegawai Kelurahan Bintaro',
    ringkasan:
      'Aplikasi web yang kami bangun selama magang untuk membantu staf Kelurahan Bintaro mencatat tugas harian, memantau progres pelayanan, dan merekap laporan kerja bulanan secara terstruktur.',
    poinPenjelasan: [
      'Mencakup 3 unit kerja utama: PTSP Bintaro (Izin Makam/IPTM, SKTM, NIB, LKPM), Seksi Kelurahan (PM1, Nikah N1–N4, Legalitas Waris), serta Satpel Dukcapil (KTP-el, KK, Akta Lahir/Mati, Surat Pindah).',
      'Dilengkapi fitur Akun Staf (Masuk & Registrasi Staf) sehingga tiap pegawai bisa mencatat dan memantau laporan pekerjaannya sendiri.',
      'Memudahkan pimpinan dan pegawai saat mencari data rekapitulasi laporan harian maupun bulanan tanpa membuka berkas kertas satu per satu.',
    ],
    tags: ['Sistem Informasi Staf', '3 Unit Layanan', 'Login & Registrasi', 'Rekap Laporan'],
  },
  {
    id: 'projek-2',
    imageKey: 'projek-portofolio-pembimbing',
    fallbackImage: 'assets/images/projek-portofolio-pembimbing.jpg',
    imageAlt:
      'Tampilan Website Portofolio Pembimbing Industri Bapak Fauzi Bimo Nugroho ASN DPMPTSP dan Atlet FIBA 3x3',
    browserLabel: 'Portofolio Pendamping • Fauzi Bimo Nugroho',
    badgeText: 'Portofolio Pembimbing Industri',
    badgeClass: 'unit-kelurahan',
    tanggal: '26 - 29 November 2026',
    pembuat: 'Muhammad Rochimuloh',
    judul: 'Website Portofolio Pendamping (Bapak Fauzi Bimo Nugroho)',
    ringkasan:
      'Website profil resmi yang kami buatkan untuk pembimbing industri di UP PMPTSP Kelurahan Bintaro agar profil pelayanan publik, konsultasi perizinan, dan kiprah olahraganya tersaji rapi dalam satu halaman.',
    poinPenjelasan: [
      'Menampilkan dua peran utama beliau: ASN DPMPTSP DKI Jakarta di Kelurahan Bintaro (+200 mitra terbantu, +50 inisiatif layanan digital) sekaligus atlet basket resmi FIBA 3x3.',
      'Menyediakan tombol cepat Konsultasi Perizinan Online untuk warga serta akses komunitas basket Mi Familia dan Basket Rabu Bahagia.',
      'Mendukung dua bahasa (ID | EN), mode Terang / Gelap, serta pembagian menu jelas: Beranda, Tentang Saya, Prestasi, Perjalanan, Portofolio, dan Wawasan.',
    ],
    tags: ['Web Profil & Portofolio', 'Dwibahasa ID / EN', 'Mode Terang & Gelap', 'Konsultasi Online'],
  },
];

interface ProjectShowcaseSectionProps {
  siteImages?: SiteImagesMap;
  onOpenLightbox: (items: PhotoDocItem[], index: number, triggerEl?: HTMLElement | null) => void;
}

export function ProjectShowcaseSection({
  siteImages,
  onOpenLightbox,
}: ProjectShowcaseSectionProps) {
  const lightboxItems: PhotoDocItem[] = INTERNSHIP_PROJECTS.map((proj) => ({
    id: proj.id,
    file: siteImages?.[proj.imageKey] || proj.fallbackImage,
    kategori: proj.badgeText,
    tanggal: proj.tanggal,
    peserta: proj.pembuat,
    judul: proj.judul,
    caption: `${proj.ringkasan} ${proj.poinPenjelasan.join(' ')}`,
  }));

  return (
    <section
      id="hasil-projek"
      className="section section-alt"
      aria-labelledby="headingHasilProjek"
    >
      <div className="container">
        <header className="section-header">
          <span className="section-eyebrow mono">Karya Nyata PKL · Di Luar Jurnal Harian</span>
          <h2 id="headingHasilProjek" className="section-title">
            Hasil Projek Selama Magang
          </h2>
          <p className="section-desc">
            Dua website utama yang kami kembangkan selama praktik kerja lapangan di Kantor
            Kelurahan Bintaro—lengkap dengan fungsi aplikasi agar mudah dijelaskan saat presentasi.
          </p>
        </header>

        <div className="projects-grid">
          {INTERNSHIP_PROJECTS.map((proj, idx) => {
            const imgSrc = siteImages?.[proj.imageKey] || proj.fallbackImage;
            return (
              <article key={proj.id} className="card project-card reveal-card">
                <div className="project-browser-frame">
                  <div className="project-browser-bar" aria-hidden="true">
                    <div className="project-browser-dots">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="project-browser-label mono">{proj.browserLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="project-preview-trigger"
                    aria-label={`Perbesar tampilan ${proj.judul}`}
                    onClick={(e) => onOpenLightbox(lightboxItems, idx, e.currentTarget)}
                  >
                    <img
                      src={imgSrc}
                      alt={proj.imageAlt}
                      width={1024}
                      height={575}
                      loading="lazy"
                      onError={(e) => handleImageFallback(e, proj.fallbackImage)}
                    />
                  </button>
                </div>

                <div className="project-card-body">
                  <div className="project-meta-strip">
                    <span className={`unit-badge ${proj.badgeClass}`}>{proj.badgeText}</span>
                    <span className="mono project-date">{proj.tanggal}</span>
                  </div>

                  <h3 className="project-title">{proj.judul}</h3>
                  <p className="project-summary">{proj.ringkasan}</p>

                  <div className="project-explain-box">
                    <span className="meta-item-label">Penjelasan Singkat Fitur &amp; Manfaat</span>
                    <ul className="project-points-list">
                      {proj.poinPenjelasan.map((point) => (
                        <li key={point}>
                          <CheckCircle2 className="icon icon-sm project-check-icon" aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="project-card-footer">
                    <div className="tag-list">
                      {proj.tags.map((tag) => (
                        <span key={tag} className="tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-print-hide"
                      onClick={(e) => onOpenLightbox(lightboxItems, idx, e.currentTarget)}
                    >
                      <Maximize2 className="icon icon-sm" aria-hidden="true" />
                      <span>Perbesar Tampilan</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
