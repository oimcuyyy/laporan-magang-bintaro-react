import { useEffect, useState } from 'react';
import { Menu, Moon, Printer, Sun, X } from 'lucide-react';
import type { SiteImagesMap, ThemeMode } from '../types/report';
import { handleImageFallback } from '../utils/format';

const NAV_ITEMS = [
  { id: 'biodata', label: 'Biodata Perusahaan' },
  { id: 'daily-activity', label: 'Daily Activity' },
  { id: 'hasil-projek', label: 'Hasil Projek' },
  { id: 'dokumentasi', label: 'Dokumentasi' },
  { id: 'tentang-kami', label: 'Tentang Kami' },
] as const;

interface NavbarProps {
  theme: ThemeMode;
  siteImages?: SiteImagesMap;
  onToggleTheme: () => void;
  onPrintPdf: () => void;
}

export function Navbar({ theme, siteImages, onToggleTheme, onPrintPdf }: NavbarProps) {
  const [activeNav, setActiveNav] = useState<string>('biodata');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Scroll spy for section highlight
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => spy.observe(sec));
    return () => spy.disconnect();
  }, []);

  // Close drawer on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [drawerOpen]);

  const isDark = theme === 'dark';

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <a
          className="brand-link"
          href="#top-sentinel"
          aria-label="Beranda Laporan Magang SMKN 20 Jakarta"
        >
          <span className="brand-logos">
            <img
              src={siteImages?.['logo-jayaraya'] || 'assets/images/logo-jayaraya.png'}
              alt="Logo DKI Jakarta Jaya Raya"
              onError={(e) => handleImageFallback(e, 'assets/images/logo-jayaraya.png')}
            />
            <span className="brand-divider" aria-hidden="true" />
            <img
              src={siteImages?.['logo-smkn20'] || 'assets/images/logo-smkn20.png'}
              alt="Logo SMKN 20 Jakarta"
              onError={(e) => handleImageFallback(e, 'assets/images/logo-smkn20.png')}
            />
          </span>
          <span className="brand-text">
            <span className="brand-title">PKL Kelurahan Bintaro</span>
            <span className="brand-sub">XI RPL SMKN 20 Jakarta</span>
          </span>
        </a>

        <nav aria-label="Menu Utama Laporan Magang">
          <ul className="nav-links" id="desktopNavLinks">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  className={`nav-link${activeNav === item.id ? ' is-active' : ''}`}
                  href={`#${item.id}`}
                  data-nav={item.id}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <button
            id="themeToggleBtn"
            className="btn-icon"
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
            aria-pressed={isDark}
            title="Ubah Tema Terang / Gelap"
          >
            {isDark ? (
              <Sun className="icon" aria-hidden="true" />
            ) : (
              <Moon className="icon" aria-hidden="true" />
            )}
          </button>

          <button
            id="navPrintBtn"
            className="btn btn-secondary nav-print-desktop"
            type="button"
            onClick={onPrintPdf}
          >
            <Printer className="icon icon-sm" aria-hidden="true" />
            <span>Cetak PDF</span>
          </button>

          <button
            id="mobileMenuBtn"
            className="btn-icon mobile-menu-btn"
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={drawerOpen}
            aria-controls="mobileDrawer"
          >
            {drawerOpen ? (
              <X className="icon" aria-hidden="true" />
            ) : (
              <Menu className="icon" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        id="mobileDrawer"
        className={`mobile-drawer${drawerOpen ? ' is-open' : ''}`}
        hidden={!drawerOpen}
      >
        <div className="container">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  className={`nav-link${activeNav === item.id ? ' is-active' : ''}`}
                  href={`#${item.id}`}
                  data-nav={item.id}
                  onClick={() => setDrawerOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile-drawer-actions">
            <button
              id="mobilePrintBtn"
              className="btn btn-primary w-full"
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onPrintPdf();
              }}
            >
              <Printer className="icon icon-sm" aria-hidden="true" />
              <span>Cetak / Export Laporan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
