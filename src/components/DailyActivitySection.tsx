import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Clock, LayoutGrid, Search, Table as TableIcon, X } from 'lucide-react';
import type {
  ActivityViewMode,
  JournalEntry,
  PageSizeOption,
} from '../types/report';
import { prefersReducedMotion, unitClassName } from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';

interface DailyActivitySectionProps {
  jurnal: JournalEntry[];
  statusJurnal: {
    rochimuloh: string;
    shabrina: string;
  };
  search: string;
  onSearchChange: (val: string) => void;
  month: 'Semua' | 'Oktober' | 'November';
  onMonthChange: (val: 'Semua' | 'Oktober' | 'November') => void;
  unit: string;
  onUnitChange: (val: string) => void;
  intern: string;
  onInternChange: (val: string) => void;
  view: ActivityViewMode;
  onViewChange: (val: ActivityViewMode) => void;
  page: number;
  onPageChange: (val: number) => void;
  pageSize: PageSizeOption;
  onPageSizeChange: (val: PageSizeOption) => void;
  onResetFilters: () => void;
  onSelectEntry: (
    entry: JournalEntry,
    triggerEl?: HTMLElement | null,
    relatedEntries?: JournalEntry[]
  ) => void;
}

const CHART_UNITS = [
  { name: 'PTSP Bintaro', color: '#0284c7' },
  { name: 'PTSP & Web', color: '#1d4ed8' },
  { name: 'IT & Web', color: '#d97706' },
  { name: 'Dukcapil', color: '#4338ca' },
  { name: 'Dukcapil & Dinsos', color: '#0f766e' },
] as const;

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

export function DailyActivitySection({
  jurnal,
  statusJurnal,
  search,
  onSearchChange,
  month,
  onMonthChange,
  unit,
  onUnitChange,
  intern,
  onInternChange,
  view,
  onViewChange,
  page,
  onPageChange,
  pageSize,
  onPageSizeChange,
  onResetFilters,
  onSelectEntry,
}: DailyActivitySectionProps) {
  const [calendarMonth, setCalendarMonth] = useState<'Oktober' | 'November'>('Oktober');
  const [expandedTimeline, setExpandedTimeline] = useState<Set<string>>(() => new Set());

  const chartRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasInteractedListRef = useRef(false);

  // Compute SVG bar counts once from jurnal
  const chartStats = useMemo(() => {
    const counts = CHART_UNITS.map((cfg) => ({
      ...cfg,
      total: jurnal.filter((j) => j.unit === cfg.name).length,
    }));
    const maxVal = Math.max(...counts.map((c) => c.total), 1);
    const oktCount = jurnal.filter((j) => j.bulan === 'Oktober').length;
    const novCount = jurnal.filter((j) => j.bulan === 'November').length;
    return { counts, maxVal, oktCount, novCount };
  }, [jurnal]);

  // Animate chart bars & their unit counts cleanly when scrolled into view
  useGSAP(
    () => {
      const root = chartRef.current;
      if (!root) return;
      const bars = root.querySelectorAll('.chart-bar-fill');
      const labels = root.querySelectorAll<SVGTextElement>('.chart-bar-value');

      if (prefersReducedMotion()) {
        labels.forEach((lbl) => {
          const finalText = lbl.getAttribute('data-count-final');
          if (finalText) lbl.textContent = finalText;
        });
        return;
      }

      if (bars.length) {
        gsap.fromTo(
          bars,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: root,
              start: 'top 92%',
              once: true,
            },
          }
        );
      }

      labels.forEach((lbl, idx) => {
        const target = Number(lbl.getAttribute('data-count-target')) || 0;
        const counter = { val: 0 };
        lbl.textContent = '0 entri';
        gsap.to(counter, {
          val: target,
          duration: gsap.utils.clamp(0.85, 1.55, 0.72 + Math.log10(Math.max(1, target)) * 0.45),
          delay: idx * 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 92%',
            once: true,
          },
          onUpdate: () => {
            lbl.textContent = `${Math.round(counter.val)} entri`;
          },
          onComplete: () => {
            lbl.textContent = `${target} entri`;
          },
        });
      });
    },
    { scope: chartRef, dependencies: [jurnal.length], revertOnUpdate: true }
  );

  // Calendar days computation for Okt / Nov 2026
  const calendarCells = useMemo(() => {
    const isOct = calendarMonth === 'Oktober';
    const year = 2026;
    const monthIndex = isOct ? 9 : 10;
    const daysInMonth = isOct ? 31 : 30;
    const firstWeekday = (new Date(year, monthIndex, 1).getDay() + 6) % 7;

    const calendarSource = jurnal.filter((j) => {
      if (intern !== 'Semua' && !j.peserta.toLowerCase().includes(intern.toLowerCase())) {
        return false;
      }
      if (unit !== 'Semua' && j.unit !== unit) {
        return false;
      }
      return true;
    });

    const entryMap = new Map<string, JournalEntry[]>();
    calendarSource.forEach((j) => {
      const existing = entryMap.get(j.tanggal);
      if (existing) existing.push(j);
      else entryMap.set(j.tanggal, [j]);
    });

    const cells: Array<{ day: number | null; entries: JournalEntry[] }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, entries: [] });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = isOct ? '10' : '11';
      const dd = day < 10 ? `0${day}` : String(day);
      const iso = `${year}-${mm}-${dd}`;
      cells.push({ day, entries: entryMap.get(iso) ?? [] });
    }
    return cells;
  }, [calendarMonth, jurnal, intern, unit]);

  // Filter activities
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jurnal.filter((item) => {
      if (month !== 'Semua' && item.bulan !== month) return false;
      if (unit !== 'Semua' && item.unit !== unit) return false;
      if (intern !== 'Semua' && !item.peserta.toLowerCase().includes(intern.toLowerCase())) {
        return false;
      }
      if (q) {
        const hay = [
          item.tanggalLabel,
          item.hari,
          item.bulan,
          item.peserta,
          item.unit,
          item.divisi,
          item.aktivitas,
          item.deskripsi,
          item.hasil,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jurnal, search, month, unit, intern]);

  const hasFilter =
    search.trim() !== '' || month !== 'Semua' || unit !== 'Semua' || intern !== 'Semua';

  const totalItems = filteredItems.length;
  const isAll = pageSize === 'Semua';
  const pageSizeNum = isAll ? Math.max(1, totalItems) : Math.max(1, Number(pageSize) || 10);
  const totalPages = totalItems === 0 ? 0 : isAll ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNum));
  const currentPage = totalPages === 0 ? 1 : Math.min(Math.max(1, page), totalPages);
  const startIdx = isAll ? 0 : (currentPage - 1) * pageSizeNum;
  const visibleItems =
    totalItems === 0 ? [] : isAll ? filteredItems : filteredItems.slice(startIdx, startIdx + pageSizeNum);

  const renderedSignature = `${view}-${pageSize}-${currentPage}-${month}-${unit}-${intern}-${search}-${visibleItems.length}`;

  // Animate filtered items gracefully on interactive filter/view/page changes & refresh ScrollTrigger heights
  useGSAP(
    () => {
      ScrollTrigger.refresh();
      if (!hasInteractedListRef.current || prefersReducedMotion()) return;
      const root = listRef.current;
      if (!root) return;
      const targets = root.querySelectorAll('tbody tr, .activity-card, .timeline-item');
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.025,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          overwrite: true,
        }
      );
    },
    { scope: listRef, dependencies: [renderedSignature] }
  );

  // Mark interactive filter/view usage after mount
  useEffect(() => {
    if (hasFilter || view !== 'table' || page !== 1 || pageSize !== '10') {
      hasInteractedListRef.current = true;
    }
  }, [hasFilter, view, page, pageSize]);

  const toggleTimeline = (id: string) => {
    setExpandedTimeline((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const svgWidth = 520;
  const rowHeight = 46;
  const svgHeight = chartStats.counts.length * rowHeight + 30;
  const labelWidth = 144;
  const barMaxWidth = svgWidth - labelWidth - 88;

  return (
    <section id="daily-activity" className="section" aria-labelledby="headingActivity">
      <div className="container">
        <header className="section-header">
          <h2 id="headingActivity" className="section-title">
            Daily Activity (Jurnal Kegiatan)
          </h2>
          <p className="section-desc">
            Catatan kronologis kegiatan magang selama 1 Oktober - 30 November 2026 berisi Tanggal,
            Hari, Aktivitas, Deskripsi, dan Hasil.
          </p>
        </header>

        {/* Journal Verification Status Notice */}
        <div id="journalStatusNotice" className="journal-status-notice" aria-live="polite">
          <div className="status-notice-card">
            <article className="status-notice-item">
              <span className="status-pill status-pill-ready">
                Muhammad Rochimuloh · Pembimbing: Fauzi Bimo Nugroho
              </span>
              <p className="status-notice-text">{statusJurnal.rochimuloh}</p>
            </article>
            <article className="status-notice-item">
              <span className="status-pill status-pill-dukcapil">
                Shabrina · Pembimbing: Rahmania Inaya
              </span>
              <p className="status-notice-text">{statusJurnal.shabrina}</p>
            </article>
          </div>
        </div>

        {/* SVG Statistics Chart + Interactive Calendar */}
        <div className="activity-overview-grid">
          <article className="card card-pad">
            <h3 className="card-title">Statistik Kegiatan per Unit Layanan</h3>
            <div ref={chartRef} id="activityChartRoot" className="chart-container" aria-live="polite">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Grafik jumlah kegiatan magang per unit layanan"
              >
                {chartStats.counts.map((c, i) => {
                  const y = i * rowHeight + 12;
                  const w = Math.round((c.total / chartStats.maxVal) * barMaxWidth);
                  return (
                    <g key={c.name} transform={`translate(0,${y})`}>
                      <text x={0} y={18} fill="currentColor" fontSize={13} fontWeight={600}>
                        {c.name}
                      </text>
                      <rect
                        x={labelWidth}
                        y={4}
                        width={barMaxWidth}
                        height={20}
                        rx={5}
                        fill="var(--bg-subtle)"
                      />
                      <rect
                        className="chart-bar-fill"
                        x={labelWidth}
                        y={4}
                        width={w}
                        height={20}
                        rx={5}
                        fill={c.color}
                      />
                      <text
                        className="chart-bar-value"
                        x={labelWidth + w + 10}
                        y={18}
                        fill="currentColor"
                        fontSize={12}
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight={700}
                        data-count-target={c.total}
                        data-count-final={`${c.total} entri`}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {c.total} entri
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p
                className="mono"
                style={{ margin: '8px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}
              >
                Distribusi bulanan: Oktober (
                <AnimatedNumber value={chartStats.oktCount} suffix=" entri" />) | November (
                <AnimatedNumber value={chartStats.novCount} suffix=" entri" delay={0.12} />)
              </p>
            </div>
          </article>

          <article className="card card-pad">
            <div className="calendar-header">
              <h3 className="card-title" style={{ margin: 0 }}>
                Kalender Kegiatan
              </h3>
              <div className="calendar-tabs" role="tablist" aria-label="Pilih bulan kalender">
                {(['Oktober', 'November'] as const).map((m) => {
                  const active = calendarMonth === m;
                  return (
                    <button
                      key={m}
                      className={`cal-tab${active ? ' is-active' : ''}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCalendarMonth(m)}
                    >
                      {m} 2026
                    </button>
                  );
                })}
              </div>
            </div>

            <div id="calendarGridRoot" className="calendar-grid">
              {WEEKDAYS.map((w) => (
                <div key={w} className="cal-weekday">
                  {w}
                </div>
              ))}
              {calendarCells.map((cell, idx) => {
                if (cell.day === null) {
                  return <div key={`empty-${idx}`} className="cal-day cal-day-empty" aria-hidden="true" />;
                }
                if (cell.entries.length > 0) {
                  const entries = cell.entries;
                  const tooltip = entries
                    .map((item) => `${item.peserta.split(' ').slice(-1)[0]}: ${item.aktivitas}`)
                    .join(' | ');
                  return (
                    <button
                      key={entries[0].id}
                      type="button"
                      className="cal-day cal-day-active"
                      title={`${entries[0].tanggalLabel} — ${tooltip}`}
                      onClick={(e) => onSelectEntry(entries[0], e.currentTarget, entries)}
                    >
                      <span>{cell.day}</span>
                      <span className="cal-dots" aria-hidden="true">
                        {entries.map((item) => (
                          <span key={item.id} className="cal-dot" />
                        ))}
                      </span>
                    </button>
                  );
                }
                return (
                  <div key={`day-${cell.day}`} className="cal-day">
                    <span>{cell.day}</span>
                  </div>
                );
              })}
            </div>
          </article>
        </div>

        {/* Search, Filter, PageSize & View Switcher */}
        <div className="card toolbar-card">
          <div className="toolbar-top">
            <div className="search-field-wrap">
              <label className="field-label" htmlFor="activitySearchInput">
                Cari Jurnal Kegiatan
              </label>
              <div className="search-box">
                <Search className="icon icon-sm search-icon" aria-hidden="true" />
                <input
                  id="activitySearchInput"
                  className="search-input"
                  type="search"
                  placeholder="Cari kata kunci: JAKEVO, IKD, KTP, SIKS-NG, web laporan, Shabrina..."
                  autoComplete="off"
                  value={search}
                  onChange={(e) => {
                    hasInteractedListRef.current = true;
                    onSearchChange(e.target.value);
                  }}
                />
                {search && (
                  <button
                    id="clearSearchBtn"
                    className="search-clear"
                    type="button"
                    aria-label="Hapus kata kunci pencarian"
                    onClick={() => {
                      hasInteractedListRef.current = true;
                      onSearchChange('');
                    }}
                  >
                    <X className="icon icon-sm" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="unitFilterSelect">
                Unit Layanan
              </label>
              <select
                id="unitFilterSelect"
                className="select-control"
                value={unit}
                onChange={(e) => {
                  hasInteractedListRef.current = true;
                  onUnitChange(e.target.value);
                }}
              >
                <option value="Semua">Semua Unit</option>
                <option value="PTSP Bintaro">Perpanjang Makam (PTSP)</option>
                <option value="PTSP & Web">PTSP &amp; Web Laporan</option>
                <option value="IT & Web">Web Laporan &amp; Portofolio</option>
                <option value="Dukcapil">Satpel Dukcapil</option>
                <option value="Dukcapil & Dinsos">Dukcapil &amp; Dinas Sosial</option>
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="internFilterSelect">
                Peserta
              </label>
              <select
                id="internFilterSelect"
                className="select-control"
                value={intern}
                onChange={(e) => {
                  hasInteractedListRef.current = true;
                  onInternChange(e.target.value);
                }}
              >
                <option value="Semua">Semua Peserta</option>
                <option value="Muhammad Rochimuloh">Muhammad Rochimuloh</option>
                <option value="Shabrina">Shabrina</option>
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="pageSizeSelect">
                Tampilkan
              </label>
              <select
                id="pageSizeSelect"
                className="select-control"
                aria-label="Atur jumlah entri Daily Activity per halaman"
                value={pageSize}
                onChange={(e) => {
                  hasInteractedListRef.current = true;
                  onPageSizeChange(e.target.value as PageSizeOption);
                }}
              >
                <option value="10">10 entri / hal.</option>
                <option value="15">15 entri / hal.</option>
                <option value="30">30 entri / hal.</option>
                <option value="Semua">Semua entri</option>
              </select>
            </div>
          </div>

          <div className="toolbar-controls">
            <div className="filter-group" role="group" aria-label="Filter bulan kegiatan">
              {(
                [
                  { value: 'Semua', label: 'Semua Bulan' },
                  { value: 'Oktober', label: 'Oktober 2026' },
                  { value: 'November', label: 'November 2026' },
                ] as const
              ).map((m) => (
                <button
                  key={m.value}
                  className={`chip-btn${month === m.value ? ' is-active' : ''}`}
                  type="button"
                  onClick={() => {
                    hasInteractedListRef.current = true;
                    onMonthChange(m.value);
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="view-switcher" role="group" aria-label="Mode tampilan jurnal">
              <button
                className={`view-btn${view === 'table' ? ' is-active' : ''}`}
                type="button"
                onClick={() => {
                  hasInteractedListRef.current = true;
                  onViewChange('table');
                }}
              >
                <TableIcon className="icon icon-sm" aria-hidden="true" />
                <span>Tabel</span>
              </button>
              <button
                className={`view-btn${view === 'cards' ? ' is-active' : ''}`}
                type="button"
                onClick={() => {
                  hasInteractedListRef.current = true;
                  onViewChange('cards');
                }}
              >
                <LayoutGrid className="icon icon-sm" aria-hidden="true" />
                <span>Kartu</span>
              </button>
              <button
                className={`view-btn${view === 'timeline' ? ' is-active' : ''}`}
                type="button"
                onClick={() => {
                  hasInteractedListRef.current = true;
                  onViewChange('timeline');
                }}
              >
                <Clock className="icon icon-sm" aria-hidden="true" />
                <span>Timeline</span>
              </button>
            </div>
          </div>
        </div>

        <div className="results-status" aria-live="polite">
          <span id="activityCountLabel">
            {totalItems === 0 ? (
              <>
                Menampilkan 0 dari <AnimatedNumber value={jurnal.length} /> entri jurnal kegiatan
              </>
            ) : totalPages > 1 ? (
              <>
                Menampilkan {startIdx + 1}-{startIdx + visibleItems.length} dari{' '}
                <AnimatedNumber value={totalItems} /> entri (Halaman {currentPage} / {totalPages})
              </>
            ) : (
              <>
                Menampilkan <AnimatedNumber value={totalItems} /> dari{' '}
                <AnimatedNumber value={jurnal.length} /> entri jurnal kegiatan
              </>
            )}
          </span>
          {hasFilter && (
            <button
              id="resetFiltersBtn"
              className="chip-btn"
              type="button"
              onClick={() => {
                hasInteractedListRef.current = true;
                onResetFilters();
              }}
            >
              Reset Filter
            </button>
          )}
        </div>

        <div ref={listRef} id="activityListRoot">
          {totalItems === 0 ? (
            <div className="card empty-state">
              <h3>Tidak ada kegiatan yang cocok</h3>
              <p>
                {search.trim()
                  ? `Kata kunci "${search.trim()}" tidak ditemukan pada filter saat ini.`
                  : 'Tidak ada entri kegiatan yang cocok dengan kombinasi filter bulan, unit, dan peserta saat ini.'}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                id="emptyResetBtn"
                onClick={() => {
                  hasInteractedListRef.current = true;
                  onResetFilters();
                }}
              >
                Tampilkan Semua {jurnal.length} Entri
              </button>
            </div>
          ) : view === 'table' ? (
            <div className="table-wrap">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Hari</th>
                    <th>Aktivitas</th>
                    <th>Deskripsi</th>
                    <th>Hasil</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((item) => (
                    <tr
                      key={item.id}
                      tabIndex={0}
                      aria-label={`Buka detail kegiatan ${item.aktivitas}`}
                      onClick={(e) => onSelectEntry(item, e.currentTarget)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectEntry(item, e.currentTarget);
                        }
                      }}
                    >
                      <td className="td-date">{item.tanggalLabel}</td>
                      <td className="td-day">{item.hari}</td>
                      <td>
                        <div className="td-title">{item.aktivitas}</div>
                        <div className="td-meta">
                          <span className={`unit-badge ${unitClassName(item.unit)}`}>
                            {item.unit}
                          </span>
                          <span>{item.peserta}</span>
                        </div>
                      </td>
                      <td>{item.deskripsi}</td>
                      <td>
                        <strong>{item.hasil}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : view === 'cards' ? (
            <div className="activity-cards-grid">
              {visibleItems.map((item) => (
                <article key={item.id} className="card activity-card">
                  <div>
                    <div className="activity-card-head">
                      <span
                        className="mono"
                        style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)' }}
                      >
                        {item.hari}, {item.tanggalLabel}
                      </span>
                      <span className={`unit-badge ${unitClassName(item.unit)}`}>{item.unit}</span>
                    </div>
                    <h3 className="card-title" style={{ marginTop: '10px' }}>
                      {item.aktivitas}
                    </h3>
                    <p className="photo-desc" style={{ marginBottom: '10px' }}>
                      {item.deskripsi}
                    </p>
                    <div className="activity-result-box">
                      <strong>Hasil:</strong> {item.hasil}
                    </div>
                  </div>
                  <div className="td-meta" style={{ justifyContent: 'space-between' }}>
                    <span>
                      Pelaksana: <strong>{item.peserta}</strong>
                    </span>
                    <button
                      type="button"
                      className="chip-btn"
                      onClick={(e) => onSelectEntry(item, e.currentTarget)}
                    >
                      Detail Aktivitas
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="timeline-list">
              {visibleItems.map((item) => {
                const isExpanded = expandedTimeline.has(item.id);
                return (
                  <article key={item.id} className="card timeline-item">
                    <span className="timeline-dot" aria-hidden="true" />
                    <div className="activity-card-head">
                      <span
                        className="mono"
                        style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--accent)' }}
                      >
                        {item.hari}, {item.tanggalLabel}
                      </span>
                      <span className={`unit-badge ${unitClassName(item.unit)}`}>{item.unit}</span>
                    </div>
                    <h3 className="card-title" style={{ marginTop: '8px' }}>
                      {item.aktivitas}
                    </h3>
                    <p className="photo-desc">{item.deskripsi}</p>
                    <div className="flex flex-wrap gap-2 items-center">
                      <button
                        type="button"
                        className="timeline-toggle"
                        aria-expanded={isExpanded}
                        onClick={() => toggleTimeline(item.id)}
                      >
                        {isExpanded ? 'Sembunyikan Hasil & Lokasi' : 'Tampilkan Hasil & Lokasi'}
                      </button>
                      <button
                        type="button"
                        className="timeline-toggle"
                        onClick={(e) => onSelectEntry(item, e.currentTarget)}
                      >
                        Buka Modal Detail
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="timeline-details">
                        <div>
                          <strong>Hasil:</strong> {item.hasil}
                        </div>
                        <div
                          className="mono"
                          style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}
                        >
                          Lokasi: {item.lokasi} | Jam: {item.jam} | Pelaksana: {item.peserta}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {totalItems > 0 && totalPages > 1 && (
          <nav
            id="activityPaginationRoot"
            className="pagination-bar"
            aria-label="Navigasi halaman jurnal kegiatan"
          >
            <span className="mono pagination-summary">
              Menampilkan {startIdx + 1}-{startIdx + visibleItems.length} dari {totalItems} entri
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="chip-btn"
                disabled={currentPage <= 1}
                onClick={() => {
                  hasInteractedListRef.current = true;
                  onPageChange(Math.max(1, currentPage - 1));
                }}
              >
                Sebelumnya
              </button>
              <div className="pagination-pages">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`chip-btn page-num-btn${p === currentPage ? ' is-active' : ''}`}
                    aria-current={p === currentPage ? 'page' : undefined}
                    onClick={() => {
                      hasInteractedListRef.current = true;
                      onPageChange(p);
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="chip-btn"
                disabled={currentPage >= totalPages}
                onClick={() => {
                  hasInteractedListRef.current = true;
                  onPageChange(Math.min(totalPages, currentPage + 1));
                }}
              >
                Berikutnya
              </button>
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}
