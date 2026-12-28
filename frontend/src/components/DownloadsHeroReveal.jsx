import { useEffect, useRef } from 'react';

const DOCS = [
  {
    id: 'company-profile',
    variant: 'main l',
    art: 'route',
    x: 0,
    y: 0,
    tilt: 0,
    start: 0,
    end: 0,
    titleEn: ['Company', 'Profile'],
    titleAr: ['الملف', 'التعريفي'],
  },
  {
    id: 'service-brochure',
    variant: 'green r',
    art: 'box',
    x: 66,
    y: 3,
    tilt: 4.5,
    start: 0.06,
    end: 0.38,
    titleEn: ['Service', 'Brochure'],
    titleAr: ['كتيب', 'الخدمات'],
  },
  {
    id: 'corporate-info',
    variant: 'white l',
    art: 'globe',
    x: -66,
    y: 3,
    tilt: -4.5,
    start: 0.25,
    end: 0.57,
    titleEn: ['Corporate', 'Information'],
    titleAr: ['معلومات', 'الشركة'],
  },
  {
    id: 'freight-services',
    variant: 'teal r',
    art: 'waves',
    x: 124,
    y: 8,
    tilt: 9,
    start: 0.46,
    end: 0.76,
    titleEn: ['Freight', 'Services'],
    titleAr: ['خدمات', 'الشحن'],
  },
  {
    id: 'customs-clearance',
    variant: 'pale l',
    art: 'gate',
    x: -124,
    y: 8,
    tilt: -9,
    start: 0.6,
    end: 0.9,
    titleEn: ['Customs', 'Clearance'],
    titleAr: ['التخليص', 'الجمركي'],
  },
];

function DocArtwork({ type }) {
  switch (type) {
    case 'route':
      return (
        <svg className="dl-doc__art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M0 88C40 88 40 30 100 22M0 70C35 70 55 12 100 8M0 100C55 100 50 48 100 40" />
          <circle cx="72" cy="28" r="2.5" fill="#3DAE49" stroke="none" />
        </svg>
      );
    case 'box':
      return (
        <svg className="dl-doc__art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M10 45h25v20H10zM37 45h25v20H37zM64 45h25v20H64zM23 67h25v20H23zM50 67h25v20H50z" />
        </svg>
      );
    case 'globe':
      return (
        <svg className="dl-doc__art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <circle cx="50" cy="55" r="36" />
          <ellipse cx="50" cy="55" rx="17" ry="36" />
          <path d="M14 55h72M21 34h58M21 76h58" />
        </svg>
      );
    case 'waves':
      return (
        <svg className="dl-doc__art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M0 40q25-20 50 0t50 0M0 55q25-20 50 0t50 0M0 70q25-20 50 0t50 0M0 85q25-20 50 0t50 0" />
        </svg>
      );
    case 'gate':
    default:
      return (
        <svg className="dl-doc__art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M15 95V35L50 12l35 23v60M28 95V48h44v47M28 62h44M28 76h44" />
        </svg>
      );
  }
}

const clamp = (v) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function DownloadsHeroReveal({ copy, ar }) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const docRefs = useRef([]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let target = 0;
    let p = motionQuery.matches ? 1 : 0;
    let rafId = 0;

    function paint() {
      const q = motionQuery.matches ? 1 : p;
      const room = easeInOutCubic(clamp(q / 0.6));
      const vw = window.innerWidth;
      const spreadScale = vw <= 480 ? 0.76 : vw <= 768 ? 0.82 : vw <= 1024 ? 0.88 : 1;

      DOCS.forEach((doc, i) => {
        const el = docRefs.current[i];
        if (!el) return;

        if (i === 0) {
          el.style.transform = `scale(${1.2 - 0.16 * room}) rotateY(${-9 + 6 * room}deg)`;
          el.style.visibility = 'visible';
          return;
        }

        const t = easeInOutCubic(clamp((q - doc.start) / (doc.end - doc.start)));
        const s = (1.2 - 0.16 * room) * (Math.abs(doc.x) > 100 ? 0.9 : 0.96);
        el.style.transform = `translate(${doc.x * spreadScale * t * (s + 0.04)}%, ${
          doc.y * t
        }%) rotate(${doc.tilt * t}deg) scale(${t ? s : 0.9}) rotateY(${
          -Math.sign(doc.x) * 5 * t
        }deg)`;
        el.style.visibility = t > 0 ? 'visible' : 'hidden';
      });
    }

    function tick() {
      p += (target - p) * 0.12;
      if (Math.abs(target - p) < 0.0008) {
        p = target;
      }
      paint();
      rafId = p === target ? 0 : requestAnimationFrame(tick);
    }

    function readScroll() {
      if (motionQuery.matches) {
        target = 1;
        p = 1;
        paint();
        return;
      }
      const maxScroll = track.offsetHeight - stage.offsetHeight;
      if (maxScroll <= 0) {
        target = 0;
      } else {
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        target = clamp((window.scrollY - trackTop) / maxScroll);
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    const handleMotionChange = () => readScroll();

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll, { passive: true });
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    paint();
    readScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', readScroll);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
    };
  }, []);

  return (
    <section ref={trackRef} className="dl-track" aria-label={copy.heroAria}>
      <div ref={stageRef} className="dl-stage">
        <div className="dl-hero">
          <div className="dl-hero__text">
            <h1 className="dl-hero__title">
              <span>{copy.heroLine1}</span>
              <span className="dl-hero__title-accent">{copy.heroLine2}</span>
            </h1>
            <span className="dl-hero__rule" aria-hidden="true" />
          </div>

          <div className="dl-stack" aria-hidden="true">
            {DOCS.map((doc, idx) => {
              const [lineA, lineB] = ar ? doc.titleAr : doc.titleEn;
              return (
                <article
                  key={doc.id}
                  ref={(el) => {
                    docRefs.current[idx] = el;
                  }}
                  className={`dl-doc dl-doc--${doc.variant.replace(' ', ' dl-doc--')}`}
                >
                  <div className="dl-doc__brand">
                    <img
                      src="/images/yas-logistics-logo.webp"
                      alt=""
                      className="dl-doc__logo"
                      width="40"
                      height="40"
                      decoding="async"
                    />
                    <span>YAS LOGISTICS</span>
                  </div>
                  <h2 className="dl-doc__title">
                    {lineA}
                    <br />
                    {lineB}
                  </h2>
                  <DocArtwork type={doc.art} />
                  <div className="dl-doc__foot">{copy.docFoot}</div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
