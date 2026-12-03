import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { handleImageFallback, prefersReducedMotion } from '../utils/format';

interface HeroSectionProps {
  heroReveal: {
    triggered: boolean;
    immediate: boolean;
  };
  totalJurnal: number;
  totalPhotos: number;
  heroImageUrl?: string;
}

export function HeroSection({
  heroReveal,
  totalJurnal,
  totalPhotos,
  heroImageUrl,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const entrancePlayedRef = useRef(false);

  // Set up scroll-linked multi-layer Hero parallax immediately on mount
  useGSAP(
    () => {
      const heroEl = heroRef.current;
      if (!heroEl || prefersReducedMotion()) return;

      heroEl.querySelectorAll<HTMLElement>('[data-parallax]').forEach((layer) => {
        const shift = Number(layer.getAttribute('data-parallax')) || 0;
        gsap.to(layer, {
          y: shift,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });

      const heroImg = heroEl.querySelector('.hero-parallax-img');
      if (heroImg) {
        gsap.fromTo(
          heroImg,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      ScrollTrigger.refresh();
    },
    { scope: heroRef }
  );

  // Hide stagger targets initially only while waiting for non-reduced intro exit,
  // then animate them & count-up metrics once intro hands off
  useGSAP(
    () => {
      const heroEl = heroRef.current;
      if (!heroEl) return;

      if (!heroReveal.triggered) {
        if (!prefersReducedMotion() && !entrancePlayedRef.current) {
          gsap.set('.hero-stagger', { opacity: 0, y: 18 });
        }
        return;
      }

      if (entrancePlayedRef.current) return;
      entrancePlayedRef.current = true;

      if (heroReveal.immediate || prefersReducedMotion()) {
        gsap.set('.hero-stagger', {
          opacity: 1,
          y: 0,
          clearProps: 'transform,opacity',
          overwrite: true,
        });
        heroEl.querySelectorAll<HTMLElement>('[data-count-target]').forEach((el) => {
          const targetVal = el.getAttribute('data-count-target');
          if (targetVal) el.textContent = targetVal;
        });
        return;
      }

      gsap.fromTo(
        '.hero-stagger',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          overwrite: true,
        }
      );

      heroEl.querySelectorAll<HTMLElement>('[data-count-target]').forEach((el) => {
        const targetVal = Number(el.getAttribute('data-count-target'));
        if (!targetVal || Number.isNaN(targetVal)) return;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: targetVal,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = String(Math.round(counter.val));
          },
        });
      });
    },
    { scope: heroRef, dependencies: [heroReveal.triggered, heroReveal.immediate] }
  );

  return (
    <section ref={heroRef} className="hero" aria-labelledby="heroHeading">
      <div className="hero-parallax-bg" aria-hidden="true">
        <div className="hero-grid-pattern" data-parallax="-45" />
        <div className="hero-aura hero-aura-primary" data-parallax="55" />
        <div className="hero-aura hero-aura-secondary" data-parallax="-30" />
      </div>

      <div className="container hero-container">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker hero-stagger">SMKN 20 Jakarta · Ujian Praktik XI RPL 2026</p>
            <h1 id="heroHeading" className="hero-title hero-stagger">
              Laporan Magang di Kantor Kelurahan Bintaro
            </h1>
            <p className="hero-sub hero-stagger">
              Dokumentasi kerja dua siswa XI RPL periode 1 Oktober sampai 30 November 2026 pada
              layanan publik dan sistem digital.
            </p>
            <div className="hero-ctas hero-stagger">
              <a className="btn btn-primary" href="#daily-activity">
                <span>Buka Jurnal Harian</span>
                <ArrowRight className="icon icon-sm" aria-hidden="true" />
              </a>
              <a className="btn btn-secondary" href="#dokumentasi">
                <span>Lihat Dokumentasi</span>
              </a>
            </div>
          </div>

          <div className="hero-stage">
            <div className="hero-backdrop-plate" aria-hidden="true" data-parallax="38" />
            <figure className="hero-figure hero-stagger" data-parallax="-22">
              <div className="hero-media-frame">
                <img
                  src={heroImageUrl || 'assets/images/hero-kantor-bintaro.jpg'}
                  alt="Tampak depan gedung Kantor Kelurahan Bintaro Kecamatan Pesanggrahan Jakarta Selatan"
                  width={426}
                  height={240}
                  className="hero-parallax-img"
                  onError={(e) => handleImageFallback(e, 'assets/images/hero-kantor-bintaro.jpg')}
                />
              </div>
              <figcaption className="hero-figcaption">
                <span>
                  <strong>Kantor Kelurahan Bintaro</strong> - Kec. Pesanggrahan
                </span>
                <span className="mono">01 Okt - 30 Nov 2026</span>
              </figcaption>
            </figure>
            <aside
              className="hero-floating-badge hero-stagger"
              data-parallax="44"
              aria-label="Ringkasan periode dan unit penugasan"
            >
              <span className="floating-badge-dot" aria-hidden="true" />
              <div>
                <span className="floating-badge-label">UP PMPTSP &amp; Satpel Dukcapil</span>
                <strong className="floating-badge-val mono">
                  {totalJurnal} Entri Jurnal Terverifikasi
                </strong>
              </div>
            </aside>
          </div>
        </div>

        {/* Architectural Segmented Metric Dock */}
        <div className="summary-strip hero-stagger" aria-label="Ringkasan capaian magang">
          <div className="metric-box">
            <span className="metric-value" id="statTotalJurnal" data-count-target={totalJurnal}>
              {totalJurnal}
            </span>
            <span className="metric-label">Entri Jurnal Terverifikasi</span>
          </div>
          <div className="metric-box">
            <span className="metric-value" data-count-target={2}>
              2
            </span>
            <span className="metric-label">Bulan Periode Magang</span>
          </div>
          <div className="metric-box">
            <span className="metric-value" id="statTotalMedia">
              {totalPhotos} + 1
            </span>
            <span className="metric-label">Foto &amp; Video Bukti Kerja</span>
          </div>
          <div className="metric-box">
            <span className="metric-value" data-count-target={2}>
              2
            </span>
            <span className="metric-label">Siswa Peserta XI RPL</span>
          </div>
        </div>
      </div>
    </section>
  );
}
