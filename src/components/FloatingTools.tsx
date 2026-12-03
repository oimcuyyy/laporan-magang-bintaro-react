import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function FloatingTools() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sentinel = document.getElementById('top-sentinel');
    if (!sentinel) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setVisible(!entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );

    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="page-progress" aria-hidden="true">
        <div id="pageProgressBar" className="page-progress-bar" />
      </div>

      <button
        id="backToTopBtn"
        className={`back-to-top${visible ? ' is-visible' : ''}`}
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Kembali ke atas halaman"
        title="Kembali ke atas"
      >
        <ArrowUp className="icon" aria-hidden="true" />
      </button>
    </>
  );
}
