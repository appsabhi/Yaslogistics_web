import { useEffect, useState } from 'react';
import './InitialLoader.css';

export default function InitialLoader() {
  const [phase, setPhase] = useState('visible'); // 'visible' | 'leaving' | 'done'

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDuration = reduced ? 120 : 600;
    const maxDuration = 1800;
    const startTime = performance.now();
    let leaveTimer = 0;
    let unmountTimer = 0;
    let startedLeaving = false;

    const triggerLeave = () => {
      if (startedLeaving) return;
      startedLeaving = true;
      const elapsed = performance.now() - startTime;
      const wait = Math.max(0, minDuration - elapsed);

      leaveTimer = window.setTimeout(() => {
        setPhase('leaving');
        unmountTimer = window.setTimeout(() => setPhase('done'), reduced ? 120 : 420);
      }, wait);
    };

    const maxTimer = window.setTimeout(triggerLeave, maxDuration);

    if (document.readyState === 'complete') {
      triggerLeave();
    } else {
      window.addEventListener('load', triggerLeave, { once: true });
    }

    return () => {
      window.clearTimeout(maxTimer);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(unmountTimer);
      window.removeEventListener('load', triggerLeave);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`yas-loader ${phase === 'leaving' ? 'is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading YAS Logistics"
    >
      <div className="yas-loader__inner">
        <img
          src="/images/yas-logistics-logo.webp"
          alt="YAS Logistics"
          className="yas-loader__logo"
          width="68"
          height="68"
          decoding="async"
        />
        <div className="yas-loader__bar" aria-hidden="true">
          <span className="yas-loader__fill" />
        </div>
      </div>
    </div>
  );
}
