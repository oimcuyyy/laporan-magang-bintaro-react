import { ExternalLink, Mail } from 'lucide-react';
import type { SiswaProfile, SiteImagesMap } from '../types/report';
import { handleImageFallback } from '../utils/format';
import { QrShareCard } from './QrShareCard';

interface TeamSectionProps {
  siswa: SiswaProfile[];
  siteImages?: SiteImagesMap;
  onFilterInternJournal: (internName: string) => void;
}

export function TeamSection({ siswa, siteImages, onFilterInternJournal }: TeamSectionProps) {
  return (
    <section
      id="tentang-kami"
      className="section"
      aria-labelledby="headingTentangKami"
      style={{ borderBottom: 'none' }}
    >
      <div className="container">
        <header className="section-header">
          <h2 id="headingTentangKami" className="section-title">
            Tentang Kami (Profil Siswa)
          </h2>
          <p className="section-desc">
            Profil lengkap dua peserta magang Kompetensi Keahlian Rekayasa Perangkat Lunak (RPL)
            SMK Negeri 20 Jakarta.
          </p>
        </header>

        <div id="teamProfilesRoot" className="team-grid">
          {siswa.map((item) => {
            const lastName = item.nama.split(' ').slice(-1)[0];
            const imageKey = item.id === 'rochimuloh' ? 'profil-rochimuloh' : 'profil-shabrina';
            const photoSrc = siteImages?.[imageKey] || item.foto;
            return (
              <article key={item.id} className="card student-card">
                <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
                  <div className="student-header">
                    <img
                      className="student-photo"
                      src={photoSrc}
                      alt={`Foto profil ${item.nama}`}
                      width={88}
                      height={88}
                      onError={(e) => handleImageFallback(e, item.foto)}
                    />
                    <div>
                      <h3 className="student-name">{item.nama}</h3>
                      <p className="student-role">{item.peran}</p>
                      <p className="student-school">
                        {item.sekolah} - {item.jurusan}
                      </p>
                    </div>
                  </div>

                  <div className="student-facts">
                    <div>
                      <span className="meta-item-label">NIS / Kelas</span>
                      <p className="meta-item-value mono">
                        {item.nis} / {item.kelas}
                      </p>
                    </div>
                    <div>
                      <span className="meta-item-label">Pembimbing Industri</span>
                      <p className="meta-item-value">{item.pembimbing || item.tempatMagang}</p>
                    </div>
                  </div>

                  <div>
                    <span className="meta-item-label">Pengalaman Selama Magang</span>
                    <p className="photo-desc">{item.pengalaman}</p>
                  </div>

                  <div>
                    <span className="meta-item-label" style={{ marginBottom: '6px' }}>
                      Bidang Kompetensi
                    </span>
                    <ul className="competency-list">
                      {item.kompetensi.map((comp) => (
                        <li key={comp}>{comp}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="meta-item-label" style={{ marginBottom: '8px' }}>
                      Software &amp; Tools yang Digunakan
                    </span>
                    <div className="tag-list">
                      {item.tools.map((tool) => (
                        <span key={tool} className="tag-pill">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="student-footer">
                  <div className="student-links">
                    <a
                      className="chip-btn inline-flex items-center gap-1.5 no-underline"
                      href={`mailto:${item.kontak.email}`}
                    >
                      <Mail className="icon icon-sm" aria-hidden="true" />
                      <span>Email</span>
                    </a>
                    <a
                      className="chip-btn inline-flex items-center gap-1.5 no-underline"
                      href={item.kontak.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="icon icon-sm" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    {item.kontak.portfolio && (
                      <a
                        className="chip-btn inline-flex items-center gap-1.5 no-underline"
                        href={item.kontak.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="icon icon-sm" aria-hidden="true" />
                        <span>{item.kontak.portfolioLabel || 'Portofolio Pembimbing'}</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-print-hide"
                    onClick={() => onFilterInternJournal(item.nama)}
                  >
                    Lihat Jurnal {lastName}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <QrShareCard />
      </div>
    </section>
  );
}
