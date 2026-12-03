import type { InstansiProfile, SiteImagesMap } from '../types/report';
import { handleImageFallback } from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';

interface CompanyProfileSectionProps {
  instansi: InstansiProfile;
  siteImages?: SiteImagesMap;
}

export function CompanyProfileSection({ instansi, siteImages }: CompanyProfileSectionProps) {
  return (
    <section id="biodata" className="section" aria-labelledby="headingBiodata">
      <div className="container">
        <header className="section-header">
          <h2 id="headingBiodata" className="section-title">
            Biodata Perusahaan
          </h2>
          <p className="section-desc">
            Profil instansi tempat magang, struktur pembimbing industri dan sekolah, visi-misi
            pelayanan, serta unit kerja penugasan siswa.
          </p>
        </header>

        <div id="companyProfileRoot">
          <div className="company-editorial-grid">
            <article className="card company-identity-card reveal-card">
              <div className="company-identity-head">
                <div className="company-emblem">
                  <img
                    src={siteImages?.['logo-jayaraya'] || 'assets/images/logo-jayaraya.png'}
                    alt="Logo Resmi Pemprov DKI Jakarta"
                    onError={(e) => handleImageFallback(e, 'assets/images/logo-jayaraya.png')}
                  />
                </div>
                <div>
                  <span className="meta-item-label">{instansi.induk}</span>
                  <h3
                    className="card-title"
                    style={{ margin: '2px 0 0 0', fontSize: 'var(--text-2xl)' }}
                  >
                    {instansi.nama}
                  </h3>
                </div>
              </div>

              <div className="company-meta-stack">
                <div>
                  <span className="meta-item-label">Alamat Lengkap</span>
                  <p className="meta-item-value">{instansi.alamat}</p>
                </div>
                <div>
                  <span className="meta-item-label">Bidang Usaha / Layanan</span>
                  <p className="meta-item-value">{instansi.bidangUsaha}</p>
                </div>
                <div>
                  <span className="meta-item-label">Telepon &amp; Surel Resmi</span>
                  <p className="meta-item-value mono">
                    {instansi.telepon} | {instansi.email}
                  </p>
                </div>
              </div>

              <div className="territory-grid">
                {(instansi.statistikWilayah || []).map((st, idx) => (
                  <div key={st.label} className="territory-tile">
                    <AnimatedNumber
                      className="territory-val"
                      value={st.nilai}
                      delay={idx * 0.08}
                    />
                    <span className="territory-label">{st.label}</span>
                  </div>
                ))}
              </div>

              <div className="hours-list">
                <span className="meta-item-label">Jam Operasional Loket</span>
                {instansi.jamOperasional.map((h) => (
                  <div key={h.hari} className="hours-row">
                    <strong>{h.hari}</strong>
                    <span className="mono">{h.jam}</span>
                  </div>
                ))}
              </div>
            </article>

            <div className="company-story-stack">
              <article className="card card-pad reveal-card">
                <h3 className="card-title">Profil Singkat Instansi</h3>
                <p className="section-desc">{instansi.sejarah}</p>
              </article>

              <article className="card card-pad reveal-card">
                <h3 className="card-title">Visi &amp; Misi Pelayanan</h3>
                <blockquote className="vision-quote">{instansi.visi}</blockquote>
                <ul className="mission-list">
                  {instansi.misi.map((misi, idx) => (
                    <li key={idx}>
                      <span className="mission-num">0{idx + 1}</span>
                      <span>{misi}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>

          <div className="leaders-grid">
            {instansi.pimpinan.map((item) => {
              const isMentor = item.peran.includes('Pembimbing Industri');
              return (
                <div
                  key={item.nama}
                  className={`leader-item reveal-card${isMentor ? ' leader-item-highlight' : ''}`}
                >
                  <span className="leader-role">{item.peran}</span>
                  <span className="leader-name">{item.nama}</span>
                  <span className="leader-title">{item.jabatan}</span>
                </div>
              );
            })}
          </div>

          <div className="sectors-grid">
            {instansi.sektorLayanan.map((sec, idx) => (
              <article
                key={sec.kode}
                className={`card sector-card reveal-card${idx === 0 ? ' sector-card-primary' : ''}`}
              >
                <div>
                  <span className="sector-badge">{sec.kode}</span>
                  <h3 className="card-title" style={{ marginTop: '10px' }}>
                    {sec.nama}
                  </h3>
                  <p className="photo-desc">{sec.fokus}</p>
                </div>
                <div className="sector-petugas">
                  Penugasan Magang: <strong>{sec.petugas}</strong>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
