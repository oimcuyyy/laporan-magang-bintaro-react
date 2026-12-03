import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { prefersReducedMotion } from '../utils/format';

interface IntroLoaderProps {
  onHeroReveal: (immediateSnap: boolean) => void;
  onIntroFinished?: () => void;
}

const LOADER_STAGES = [
  { min: 1, text: 'Menghubungkan identitas instansi...' },
  { min: 34, text: 'Menyiapkan 43 entri jurnal kegiatan PKL...' },
  { min: 70, text: 'Mengaktifkan animasi & galeri dokumentasi...' },
  { min: 100, text: 'Laporan siap ditampilkan.' },
] as const;

export function IntroLoader({ onHeroReveal, onIntroFinished }: IntroLoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  const onHeroRevealRef = useRef(onHeroReveal);
  const onIntroFinishedRef = useRef(onIntroFinished);
  onHeroRevealRef.current = onHeroReveal;
  onIntroFinishedRef.current = onIntroFinished;

  const [dismissed, setDismissed] = useState<boolean>(() => prefersReducedMotion());
  const [percent, setPercent] = useState(1);
  const [phaseText, setPhaseText] = useState<string>(LOADER_STAGES[0].text);

  useEffect(() => {
    if (dismissed) {
      document.documentElement.classList.remove('is-intro-active');
    }
    return () => {
      document.documentElement.classList.remove('is-intro-active');
    };
  }, [dismissed]);

  useGSAP(
    () => {
      if (dismissed) {
        onHeroRevealRef.current(true);
        onIntroFinishedRef.current?.();
        return;
      }

      const loaderEl = loaderRef.current;
      if (!loaderEl || prefersReducedMotion()) {
        document.documentElement.classList.remove('is-intro-active');
        setDismissed(true);
        onHeroRevealRef.current(true);
        onIntroFinishedRef.current?.();
        return;
      }

      let heroRevealed = false;
      let introClosed = false;
      let failsafeTimer: number | null = null;

      const triggerHeroOnce = (immediateSnap: boolean) => {
        if (heroRevealed) return;
        heroRevealed = true;
        onHeroRevealRef.current(immediateSnap);
      };

      const finalizeClose = (immediateSnap: boolean) => {
        if (introClosed) return;
        introClosed = true;
        if (failsafeTimer !== null) {
          window.clearTimeout(failsafeTimer);
          failsafeTimer = null;
        }
        document.documentElement.classList.remove('is-intro-active');
        triggerHeroOnce(immediateSnap);
        setDismissed(true);
        onIntroFinishedRef.current?.();
      };

      const progressObj = { pct: 1 };
      let activeStageIdx = 0;

      const syncProgressVisual = () => {
        const rounded = Math.min(100, Math.max(1, Math.round(progressObj.pct)));
        setPercent(rounded);
        if (fillRef.current) {
          gsap.set(fillRef.current, { scaleX: rounded / 100 });
        }

        let stageIdx = 0;
        for (let i = LOADER_STAGES.length - 1; i >= 0; i--) {
          if (rounded >= LOADER_STAGES[i].min) {
            stageIdx = i;
            break;
          }
        }
        if (stageIdx !== activeStageIdx) {
          activeStageIdx = stageIdx;
          setPhaseText(LOADER_STAGES[stageIdx].text);
        }
      };

      syncProgressVisual();

      // Ambient orbital rotation + track sheen while loading toward 100%
      const outerTween = gsap.to('.loader-ring-outer', {
        rotation: 360,
        duration: 24,
        repeat: -1,
        ease: 'none',
      });
      const innerTween = gsap.to('.loader-ring-inner', {
        rotation: -360,
        duration: 16,
        repeat: -1,
        ease: 'none',
      });
      const sheenTween = sheenRef.current
        ? gsap.fromTo(
            sheenRef.current,
            { xPercent: -100 },
            { xPercent: 220, duration: 1.05, repeat: -1, ease: 'power1.inOut' }
          )
        : null;

      const masterTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => finalizeClose(false),
      });

      masterTl
        .addLabel('emblemIn', 0)
        .from('.loader-stage-ring', { scale: 0.86, opacity: 0, duration: 0.8 }, 'emblemIn')
        .from('.loader-kicker', { y: 12, opacity: 0, duration: 0.45 }, 'emblemIn+=0.05')
        .from(
          '.loader-emblem-kelurahan',
          {
            x: -88,
            y: 20,
            scale: 0.72,
            rotation: -8,
            opacity: 0,
            filter: 'blur(10px)',
            duration: 0.85,
            ease: 'power4.out',
          },
          'emblemIn+=0.08'
        )
        .from(
          '.loader-emblem-school',
          {
            x: 88,
            y: -20,
            scale: 0.72,
            rotation: 8,
            opacity: 0,
            filter: 'blur(10px)',
            duration: 0.85,
            ease: 'power4.out',
          },
          '<'
        )
        .to(
          '.loader-crest-halo circle',
          { strokeDashoffset: 0, duration: 1.15, stagger: 0.12, ease: 'power2.out' },
          'emblemIn+=0.32'
        )
        .from('.loader-connector-node', { scale: 0.35, opacity: 0, duration: 0.4 }, 'emblemIn+=0.35')
        .from('.loader-connector-line', { scaleX: 0, stagger: 0.06, duration: 0.5 }, 'emblemIn+=0.42')
        .from(
          '.loader-title, .loader-phase, .loader-progress',
          { y: 16, opacity: 0, stagger: 0.08, duration: 0.5 },
          'emblemIn+=0.28'
        )
        .addLabel('progressRun', 'emblemIn+=0.45')
        .to(progressObj, { pct: 34, duration: 0.75, ease: 'power2.out', onUpdate: syncProgressVisual }, 'progressRun')
        .to(progressObj, { pct: 76, duration: 0.9, ease: 'power1.inOut', onUpdate: syncProgressVisual }, '>')
        .to(progressObj, { pct: 100, duration: 0.85, ease: 'power2.inOut', onUpdate: syncProgressVisual }, '>')
        .to(
          '.loader-emblem-kelurahan .loader-crest-wrap',
          { y: -7, duration: 0.6, repeat: 3, yoyo: true, ease: 'sine.inOut' },
          'progressRun+=0.2'
        )
        .to(
          '.loader-emblem-school .loader-crest-wrap',
          { y: 7, duration: 0.6, repeat: 3, yoyo: true, ease: 'sine.inOut' },
          'progressRun+=0.2'
        )
        .to(
          '.loader-connector-node',
          { scale: 1.28, duration: 0.45, repeat: 3, yoyo: true, ease: 'sine.inOut' },
          'progressRun+=0.35'
        )
        .addLabel('exitStage', 'progressRun+=2.68')
        .to(
          '.loader-stage',
          { y: -26, scale: 0.97, opacity: 0, duration: 0.36, ease: 'power3.in' },
          'exitStage'
        )
        .to(loaderEl, { yPercent: -100, duration: 0.5, ease: 'power4.inOut' }, 'exitStage+=0.14')
        .call(() => triggerHeroOnce(false), [], 'exitStage+=0.30');

      failsafeTimer = window.setTimeout(() => finalizeClose(true), 5200);

      return () => {
        if (failsafeTimer !== null) window.clearTimeout(failsafeTimer);
        outerTween.kill();
        innerTween.kill();
        sheenTween?.kill();
        masterTl.kill();
      };
    },
    { scope: loaderRef, dependencies: [dismissed] }
  );

  if (dismissed) return null;

  return (
    <div
      ref={loaderRef}
      id="pageLoader"
      className="page-loader"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loaderTitleText"
      aria-describedby="loaderPhaseText"
    >
      <div className="loader-bg" aria-hidden="true">
        <div className="loader-grid" />
        <div className="loader-orb loader-orb-a" />
        <div className="loader-orb loader-orb-b" />
        <svg className="loader-stage-ring" viewBox="0 0 420 420" fill="none">
          <circle className="loader-ring-outer" cx="210" cy="210" r="196" />
          <circle className="loader-ring-inner" cx="210" cy="210" r="154" />
        </svg>
      </div>

      <div className="loader-stage">
        <p className="loader-kicker">SMKN 20 Jakarta · Kantor Kelurahan Bintaro</p>

        <div className="loader-emblems">
          <div className="loader-emblem-unit loader-emblem-kelurahan">
            <div className="loader-crest-wrap">
              <svg className="loader-crest-halo" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="54" />
              </svg>
              <img
                src="assets/images/logo-jayaraya.png"
                alt="Logo Pemprov DKI Jakarta dan Kelurahan Bintaro"
                width={84}
                height={84}
              />
            </div>
            <span className="loader-emblem-name">Kelurahan Bintaro</span>
            <span className="loader-emblem-sub">Pemprov DKI Jakarta</span>
          </div>

          <div className="loader-connector" aria-hidden="true">
            <span className="loader-connector-line loader-line-left" />
            <span className="loader-connector-node" />
            <span className="loader-connector-line loader-line-right" />
          </div>

          <div className="loader-emblem-unit loader-emblem-school">
            <div className="loader-crest-wrap">
              <svg className="loader-crest-halo" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="54" />
              </svg>
              <img
                src="assets/images/logo-smkn20.png"
                alt="Logo SMK Negeri 20 Jakarta"
                width={84}
                height={84}
              />
            </div>
            <span className="loader-emblem-name">SMKN 20 Jakarta</span>
            <span className="loader-emblem-sub">Kompetensi XI RPL</span>
          </div>
        </div>

        <h2 id="loaderTitleText" className="loader-title">
          Laporan Magang Industri
        </h2>
        <p id="loaderPhaseText" className="loader-phase">
          {phaseText}
        </p>

        <div className="loader-progress">
          <div className="loader-progress-meta">
            <span className="loader-progress-label">Memuat Portal Laporan</span>
            <span id="loaderPercentValue" className="loader-percent mono">
              {percent}%
            </span>
          </div>
          <div className="loader-track" aria-hidden="true">
            <div ref={fillRef} id="loaderTrackFill" className="loader-track-fill">
              <span ref={sheenRef} className="loader-track-sheen" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
