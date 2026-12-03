import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type {
  ActivityViewMode,
  JournalEntry,
  PageSizeOption,
  PhotoDocItem,
  ThemeMode,
} from './types/report';
import { MAGANG_DATA } from './data/reportData';
import { useLocalMedia } from './hooks/useLocalMedia';
import { useSupabaseReport } from './hooks/useSupabaseReport';
import { prefersReducedMotion } from './utils/format';
import { IntroLoader } from './components/IntroLoader';
import { FloatingTools } from './components/FloatingTools';
import { Navbar } from './components/Navbar';
import { PrintBanner } from './components/PrintBanner';
import { HeroSection } from './components/HeroSection';
import { CompanyProfileSection } from './components/CompanyProfileSection';
import { DailyActivitySection } from './components/DailyActivitySection';
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection';
import { DocumentationSection } from './components/DocumentationSection';
import { TeamSection } from './components/TeamSection';
import { Footer } from './components/Footer';
import { ActivityDetailModal } from './components/ActivityDetailModal';
import { LightboxModal } from './components/LightboxModal';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const THEME_STORAGE_KEY = 'pkl_bintaro_theme_v1';

function getInitialTheme(): ThemeMode {
  try {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Fallback
  }
  return 'light';
}

export function App() {
  const appRef = useRef<HTMLDivElement>(null);

  // Theme State
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#060b16' : '#f3f6fb');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Safe fallback
    }
  }, [theme]);

  // Intro & Hero Reveal Handoff State
  const [heroReveal, setHeroReveal] = useState<{ triggered: boolean; immediate: boolean }>(() =>
    prefersReducedMotion()
      ? { triggered: true, immediate: true }
      : { triggered: false, immediate: false }
  );

  const handleHeroReveal = useCallback((immediateSnap: boolean) => {
    setHeroReveal({ triggered: true, immediate: immediateSnap });
  }, []);

  // Daily Activity Filter, View, & Pagination State
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState<'Semua' | 'Oktober' | 'November'>('Semua');
  const [unit, setUnit] = useState('Semua');
  const [intern, setIntern] = useState('Semua');
  const [view, setView] = useState<ActivityViewMode>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>('10');

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setMonth('Semua');
    setUnit('Semua');
    setIntern('Semua');
    setPage(1);
  }, []);

  // IndexedDB Local Media Hook (offline photo fallback) & Supabase Cloud Sync
  const media = useLocalMedia(MAGANG_DATA.dokumentasi);
  const cloud = useSupabaseReport(MAGANG_DATA.jurnal, MAGANG_DATA.dokumentasi);

  const activeJurnal = cloud.jurnal;
  const activeGalleryItems = cloud.isCloudReady ? cloud.cloudGalleryItems : media.effectiveGalleryItems;
  const activeCustomPhotoCount = cloud.isCloudReady ? cloud.cloudCustomCount : media.localPhotoCount;
  const activeTotalPhotoCount = cloud.isCloudReady
    ? cloud.cloudTotalPhotoCount
    : media.totalPhotoCount;

  // Modals State & Focus Restoration
  const [modalEntryState, setModalEntryState] = useState<{
    entry: JournalEntry;
    relatedEntries?: JournalEntry[];
  } | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    items: PhotoDocItem[];
    index: number;
  } | null>(null);
  const lastFocusedElRef = useRef<HTMLElement | null>(null);

  const restoreFocus = useCallback(() => {
    const target = lastFocusedElRef.current;
    lastFocusedElRef.current = null;
    if (target && typeof target.focus === 'function') {
      requestAnimationFrame(() => target.focus());
    }
  }, []);

  const handleOpenEntryModal = useCallback(
    (entry: JournalEntry, triggerEl?: HTMLElement | null, relatedEntries?: JournalEntry[]) => {
      lastFocusedElRef.current = triggerEl ?? (document.activeElement as HTMLElement | null);
      setModalEntryState({ entry, relatedEntries });
    },
    []
  );

  const handleCloseEntryModal = useCallback(() => {
    setModalEntryState(null);
    restoreFocus();
  }, [restoreFocus]);

  const handleOpenLightbox = useCallback(
    (items: PhotoDocItem[], index: number, triggerEl?: HTMLElement | null) => {
      lastFocusedElRef.current = triggerEl ?? (document.activeElement as HTMLElement | null);
      setLightboxState({ items, index });
    },
    []
  );

  const handleCloseLightbox = useCallback(() => {
    setLightboxState(null);
    restoreFocus();
  }, [restoreFocus]);

  // Global Scroll Progress, Scrolled Header, & Safe Reveal Batching
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const root = appRef.current;
      if (!root) return;

      const header = root.querySelector('.site-header');
      const progressBar = document.getElementById('pageProgressBar');

      const revealTargets = gsap.utils.toArray<HTMLElement>(
        '.reveal-card, .student-card, .share-card',
        root
      );
      let pendingRevealTargets: HTMLElement[] = [];

      const syncRevealVisibility = (includeEdgeViewport: boolean) => {
        if (!pendingRevealTargets.length) return;
        const threshold = window.innerHeight * (includeEdgeViewport ? 0.98 : 0.55);
        const remaining: HTMLElement[] = [];
        pendingRevealTargets.forEach((el) => {
          if (!el || !el.isConnected) return;
          if (gsap.isTweening(el)) {
            remaining.push(el);
            return;
          }
          if (el.getBoundingClientRect().top <= threshold) {
            gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform', overwrite: true });
          } else {
            remaining.push(el);
          }
        });
        pendingRevealTargets = remaining;
      };

      const progressSt = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (progressBar) gsap.set(progressBar, { scaleX: self.progress });
          if (header) header.classList.toggle('is-scrolled', self.scroll() > 24);
          syncRevealVisibility(false);
        },
      });

      const threshold = window.innerHeight * 0.96;
      const belowFoldTargets: HTMLElement[] = [];
      revealTargets.forEach((el) => {
        if (el.getBoundingClientRect().top > threshold) {
          belowFoldTargets.push(el);
        } else {
          gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform' });
        }
      });

      pendingRevealTargets = belowFoldTargets.slice();

      let batchTriggers: ScrollTrigger[] = [];
      if (belowFoldTargets.length) {
        gsap.set(belowFoldTargets, { opacity: 0, y: 22 });
        const revealBatch = (batch: Element[]) => {
          const batchSet = new Set(batch);
          pendingRevealTargets = pendingRevealTargets.filter((el) => !batchSet.has(el));
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.52,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform',
            overwrite: true,
          });
        };
        batchTriggers = ScrollTrigger.batch(belowFoldTargets, {
          start: 'top 94%',
          once: true,
          onEnter: revealBatch,
          onEnterBack: revealBatch,
        });
      }

      const handleScrollEnd = () => syncRevealVisibility(true);
      ScrollTrigger.addEventListener('scrollEnd', handleScrollEnd);

      // IntersectionObserver safety net so fast anchor jumps / smooth scrolls never leave cards hidden
      const safetyIo =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(
              (entries) => {
                const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target);
                if (!visible.length) return;
                const visSet = new Set(visible);
                pendingRevealTargets = pendingRevealTargets.filter((el) => !visSet.has(el));
                gsap.to(visible, {
                  opacity: 1,
                  y: 0,
                  duration: 0.45,
                  stagger: 0.05,
                  ease: 'power3.out',
                  clearProps: 'transform',
                  overwrite: 'auto',
                });
                visible.forEach((el) => safetyIo?.unobserve(el));
              },
              { rootMargin: '80px 0px', threshold: 0.01 }
            )
          : null;
      belowFoldTargets.forEach((el) => safetyIo?.observe(el));

      const syncTimers: number[] = [];
      const scheduleRevealSync = () => {
        syncTimers.push(window.setTimeout(() => syncRevealVisibility(true), 120));
        syncTimers.push(window.setTimeout(() => syncRevealVisibility(true), 600));
        syncTimers.push(window.setTimeout(() => syncRevealVisibility(true), 1100));
      };
      window.addEventListener('hashchange', scheduleRevealSync);

      const anchorHandlers: Array<{ el: Element; fn: () => void }> = [];
      root.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        const fn = () => scheduleRevealSync();
        anchor.addEventListener('click', fn);
        anchorHandlers.push({ el: anchor, fn });
      });

      ScrollTrigger.refresh();

      return () => {
        progressSt.kill();
        batchTriggers.forEach((st) => st.kill());
        safetyIo?.disconnect();
        ScrollTrigger.removeEventListener('scrollEnd', handleScrollEnd);
        window.removeEventListener('hashchange', scheduleRevealSync);
        syncTimers.forEach((id) => window.clearTimeout(id));
        anchorHandlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
        // Clear any pending inline opacity/transform so reveals never stay stuck
        revealTargets.forEach((el) => {
          gsap.set(el, { clearProps: 'transform,opacity' });
        });
      };
    },
    { scope: appRef }
  );

  // Print Preparation (Expand all 43 rows in table mode before print, restore afterprint)
  const printSnapshotRef = useRef<{
    view: ActivityViewMode;
    pageSize: PageSizeOption;
    page: number;
  } | null>(null);

  const viewStateRef = useRef({ view, pageSize, page });
  viewStateRef.current = { view, pageSize, page };

  const enterPrintView = useCallback(() => {
    document.querySelectorAll<Element>('[data-count-final]').forEach((el) => {
      const finalVal = el.getAttribute('data-count-final');
      if (finalVal) el.textContent = finalVal;
    });
    if (!printSnapshotRef.current) {
      printSnapshotRef.current = { ...viewStateRef.current };
    }
    if (viewStateRef.current.view !== 'table' || viewStateRef.current.pageSize !== 'Semua') {
      flushSync(() => {
        setView('table');
        setPageSize('Semua');
        setPage(1);
      });
    }
  }, []);

  const restorePrintView = useCallback(() => {
    const snap = printSnapshotRef.current;
    if (!snap) return;
    printSnapshotRef.current = null;
    setView(snap.view);
    setPageSize(snap.pageSize);
    setPage(snap.page);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  useEffect(() => {
    window.addEventListener('beforeprint', enterPrintView);
    window.addEventListener('afterprint', restorePrintView);
    return () => {
      window.removeEventListener('beforeprint', enterPrintView);
      window.removeEventListener('afterprint', restorePrintView);
    };
  }, [enterPrintView, restorePrintView]);

  const handlePrintPdf = useCallback(() => {
    enterPrintView();
    window.print();
  }, [enterPrintView]);

  const handleFilterInternJournal = useCallback((internName: string) => {
    setIntern(internName);
    setUnit('Semua');
    setMonth('Semua');
    setSearch('');
    setPage(1);
    document.getElementById('daily-activity')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div ref={appRef}>
      <IntroLoader
        onHeroReveal={handleHeroReveal}
        onIntroFinished={() => ScrollTrigger.refresh()}
      />

      <a className="skip-link" href="#main-content">
        Lewati ke konten utama
      </a>

      <FloatingTools />

      <div id="top-sentinel" aria-hidden="true" />

      <Navbar
        theme={theme}
        siteImages={cloud.siteImages}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onPrintPdf={handlePrintPdf}
      />

      <main id="main-content">
        <PrintBanner siteImages={cloud.siteImages} />

        <HeroSection
          heroReveal={heroReveal}
          totalJurnal={activeJurnal.length}
          totalPhotos={activeTotalPhotoCount}
          heroImageUrl={cloud.siteImages['hero-kantor-bintaro']}
        />

        <CompanyProfileSection instansi={MAGANG_DATA.instansi} siteImages={cloud.siteImages} />

        <DailyActivitySection
          jurnal={activeJurnal}
          statusJurnal={MAGANG_DATA.statusJurnal}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          month={month}
          onMonthChange={(val) => {
            setMonth(val);
            setPage(1);
          }}
          unit={unit}
          onUnitChange={(val) => {
            setUnit(val);
            setPage(1);
          }}
          intern={intern}
          onInternChange={(val) => {
            setIntern(val);
            setPage(1);
          }}
          view={view}
          onViewChange={(val) => setView(val)}
          page={page}
          onPageChange={setPage}
          pageSize={pageSize}
          onPageSizeChange={(val) => {
            setPageSize(val);
            setPage(1);
          }}
          onResetFilters={handleResetFilters}
          onSelectEntry={handleOpenEntryModal}
        />

        <ProjectShowcaseSection
          siteImages={cloud.siteImages}
          onOpenLightbox={handleOpenLightbox}
        />

        <DocumentationSection
          basePhotos={MAGANG_DATA.dokumentasi}
          effectiveItems={activeGalleryItems}
          localPhotoCount={activeCustomPhotoCount}
          isCloudStorage={cloud.isCloudReady}
          onAddPhotos={cloud.isCloudReady ? cloud.addCloudPhotos : media.addUploadedPhotos}
          onReplaceSlot={cloud.isCloudReady ? cloud.replaceCloudSlot : media.replaceDefaultSlot}
          onDeleteUploaded={cloud.isCloudReady ? cloud.deleteCloudPhoto : media.deleteUploadedPhoto}
          onRestoreSlot={cloud.isCloudReady ? cloud.restoreCloudSlot : media.restoreDefaultSlot}
          onResetAllPhotos={cloud.isCloudReady ? cloud.resetAllCloudPhotos : media.resetAllPhotos}
          onOpenLightbox={handleOpenLightbox}
        />

        <TeamSection
          siswa={MAGANG_DATA.siswa}
          siteImages={cloud.siteImages}
          onFilterInternJournal={handleFilterInternJournal}
        />
      </main>

      <Footer siteImages={cloud.siteImages} />

      <ActivityDetailModal
        entry={modalEntryState?.entry ?? null}
        relatedEntries={modalEntryState?.relatedEntries}
        onSelectEntry={(nextEntry) =>
          setModalEntryState((prev) => (prev ? { ...prev, entry: nextEntry } : null))
        }
        onClose={handleCloseEntryModal}
      />

      <LightboxModal
        items={lightboxState?.items ?? []}
        activeIndex={lightboxState?.index ?? null}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => (prev ? { ...prev, index: nextIdx } : null))
        }
        onClose={handleCloseLightbox}
      />
    </div>
  );
}

export default App;
