import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import './YasApproach.css';

const STAGES = [
  {
    number: '01',
    title: 'Understand',
    text: 'We take the time to understand your shipping needs and find the right logistics solutions for your business.',
  },
  {
    number: '02',
    title: 'Coordinate',
    text: 'From road transport to sea and air freight, we coordinate every shipment carefully to keep your cargo moving smoothly.',
  },
  {
    number: '03',
    title: 'Deliver',
    text: 'With reliable freight services and customs clearance support, we help your goods reach their destination with ease.',
  },
];

export default function YasApproach() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const trackRef = useRef(null);
  const pinRef = useRef(null);
  const seaRef = useRef(null);
  const boatRef = useRef(null);
  const wakeRef = useRef(null);
  const routeRef = useRef(null);
  const closingRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    const sea = seaRef.current;
    const boat = boatRef.current;
    const wake = wakeRef.current;
    const route = routeRef.current;
    const closing = closingRef.current;
    if (!track || !pin || !sea || !boat || !wake || !route || !closing) return undefined;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 700px)');
    let reduced = reducedQuery.matches;
    let mobile = mobileQuery.matches;
    let current = 0;
    let goal = 0;
    let initialized = false;
    let frameId = 0;

    const read = () => {
      const rect = track.getBoundingClientRect();
      const stickyDistance = Math.max(track.offsetHeight - pin.offsetHeight, 1);
      goal = reduced ? 1 : Math.min(1, Math.max(0, -rect.top / stickyDistance));

      if (!initialized) {
        current = goal;
        initialized = true;
      }
    };

    const applyReducedLayout = () => {
      if (!reduced) return;
      track.style.height = 'auto';
      pin.style.cssText = 'position:static;height:auto;padding:40px 0 80px';
      if (mobile) {
        cardRefs.current.forEach((card) => {
          if (card) {
            card.style.cssText = 'grid-row:auto;margin-top:12px;opacity:1;transform:none';
          }
        });
      }
    };

    const frame = () => {
      current += (goal - current) * (reduced ? 1 : 0.09);

      const back = (1 - current) * 62;
      boat.style.transform = mobile
        ? `translateY(${(1 - current) * 30 - 6}svh) rotate(-90deg)`
        : `translateX(${-back}%)`;

      let seaPosition = `${-current * 260}px 0`;
      if (mobile) seaPosition = `0 ${current * 220}px`;
      if (reduced) seaPosition = '0 0';
      sea.style.backgroundPosition = seaPosition;

      wake.style.opacity = `${0.35 + Math.min(0.65, Math.abs(goal - current) * 8)}`;
      route.style.strokeDashoffset = `${1 - current}`;

      const thresholds = [0.08, 0.45, 0.78];
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        let on = current > thresholds[index];
        if (mobile) on = on && current <= (thresholds[index + 1] ?? 2);
        if (reduced) on = true;
        card.classList.toggle('is-active', on);
      });
      closing.classList.toggle('is-active', reduced || current > 0.9);

      frameId = window.requestAnimationFrame(frame);
    };

    const onReducedChange = (event) => {
      reduced = event.matches;
      if (!reduced) {
        track.style.height = '';
        pin.style.cssText = '';
        cardRefs.current.forEach((card) => {
          if (card) card.style.cssText = '';
        });
      }
      applyReducedLayout();
      read();
    };

    const onMobileChange = (event) => {
      mobile = event.matches;
      cardRefs.current.forEach((card) => {
        if (card) card.style.cssText = '';
      });
      applyReducedLayout();
      read();
    };

    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    reducedQuery.addEventListener('change', onReducedChange);
    mobileQuery.addEventListener('change', onMobileChange);
    applyReducedLayout();
    read();
    frame();

    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      reducedQuery.removeEventListener('change', onReducedChange);
      mobileQuery.removeEventListener('change', onMobileChange);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section className="yas-approach" aria-labelledby="yas-approach-title">
      <header className="yas-approach__header">
        <div>
          <small>{ar ? '02 / نهج ياس' : '02 / THE YAS APPROACH'}</small>
          <h1 id="yas-approach-title">
            {ar ? 'ما وراء الخدمات اللوجستية' : 'Beyond Logistics'}
            <span>{ar ? 'نقدم الثقة' : ' Delivering Trust'}</span>
          </h1>
        </div>
        <p>
          {ar
            ? 'في ياس للخدمات اللوجستية، نؤمن أن كل شحنة ناجحة تبدأ بفهم واضح وتخطيط مدروس والتزام بخدمة موثوقة.'
            : 'At YAS Logistics, we believe every successful shipment begins with a clear understanding, thoughtful planning and a commitment to dependable service.'}
        </p>
      </header>

      <div ref={trackRef} className="yas-approach__track">
        <div ref={pinRef} className="yas-approach__pin">
          <div className="yas-approach__stage">
            <div ref={seaRef} className="yas-approach__sea" aria-hidden="true">
              <div ref={boatRef} className="yas-approach__boat">
                <div ref={wakeRef} className="yas-approach__wake" />
                <img
                  src="/images/yas-approach-ship.webp"
                  alt=""
                  width="1196"
                  height="232"
                  loading="lazy"
                  decoding="async"
                />
                <svg viewBox="0 0 598 116" preserveAspectRatio="none">
                  <path
                    ref={routeRef}
                    d="M24 101C90 98 130 70 190 56S290 56 345 66S450 80 550 47"
                    fill="none"
                    stroke="#2fc04f"
                    strokeWidth="3"
                    pathLength="1"
                    strokeDasharray="1"
                  />
                </svg>
              </div>
            </div>

            {STAGES.map((stage, index) => (
              <article
                key={stage.number}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                className={`yas-approach__card yas-approach__card--${index + 1}`}
              >
                <small>{stage.number}</small>
                <h3>{ar ? ({ '01': 'الفهم', '02': 'التنسيق', '03': 'التسليم' }[stage.number]) : stage.title}</h3>
                <p>{ar ? ({
                  '01': 'نخصص الوقت لفهم احتياجات الشحن الخاصة بك وإيجاد الحلول اللوجستية المناسبة لعملك.',
                  '02': 'بدءاً من النقل البري ووصولاً إلى الشحن البحري والجوي، نعمل على تنسيق كل عملية شحن بعناية لضمان استمرار حركة بضائعك بسلاسة.',
                  '03': 'من خلال خدمات الشحن الموثوقة ودعم التخليص الجمركي، نساعد بضائعك على الوصول إلى وجهتها بكل سهولة.',
                }[stage.number]) : stage.text}</p>
              </article>
            ))}
          </div>

          <h2 ref={closingRef} className="yas-approach__closing">
            {ar ? 'كل رحلة تهم.' : 'Every journey matters'} <span>{ar ? 'كل حركة لها وزنها.' : 'Every movement counts'}</span>
          </h2>
        </div>
      </div>
    </section>
  );
}