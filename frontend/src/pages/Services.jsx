import { useCallback, useEffect, useState } from 'react';
import ServicesJourney from '../components/ServicesJourney';
import { useLanguage } from '../context/LanguageContext';
import './Services.css';

const QUICK_SERVICES = [
  { id: 'road', hash: 'road-freight', targetU: 1.35 },
  { id: 'sea', hash: 'sea-freight', targetU: 2.35 },
  { id: 'air', hash: 'air-freight', targetU: 3.35 },
  { id: 'customs', hash: 'customs-clearance', targetU: 0.25 },
];

export default function Services() {
  const { lang, messages, t } = useLanguage();
  const heading = t('services.heroHeading');
  const [typedHeading, setTypedHeading] = useState('');
  const [typingComplete, setTypingComplete] = useState(false);
  const [descriptionVisible, setDescriptionVisible] = useState(false);
  const [activeService, setActiveService] = useState(null);

  const scrollToService = useCallback((service, behavior = 'smooth') => {
    const storyEl = document.querySelector('.sj-story');
    const isFallback = document.querySelector('.sj--fallback');

    if (storyEl && !isFallback) {
      const totalScroll = Math.max(1, storyEl.offsetHeight);
      const bandHeight = totalScroll / 4;
      const storyTop = storyEl.getBoundingClientRect().top + window.scrollY;
      const targetY = Math.max(0, storyTop + bandHeight * service.targetU - window.innerHeight * 0.5);
      window.scrollTo({ top: targetY, behavior });
    } else {
      const el = document.getElementById(service.hash);
      if (el) {
        el.scrollIntoView({ behavior, block: 'start' });
      }
    }

    if (window.location.hash !== `#${service.hash}`) {
      window.history.replaceState(null, '', `#${service.hash}`);
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return undefined;
    const match = QUICK_SERVICES.find((item) => item.hash === hash);
    if (!match) return undefined;
    const timer = window.setTimeout(() => scrollToService(match, 'smooth'), 120);
    return () => window.clearTimeout(timer);
  }, [scrollToService]);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let index = 0;
    let typingTimer;
    let descriptionTimer;

    if (reduceMotion || lang === 'ar') {
      // Display Arabic headline intact so cursive ligatures never break mid-typing
      setTypedHeading(heading);
      setTypingComplete(true);
      setDescriptionVisible(true);
      return undefined;
    }

    setTypedHeading('');
    setTypingComplete(false);
    setDescriptionVisible(false);

    typingTimer = window.setInterval(() => {
      index += 1;
      setTypedHeading(heading.slice(0, index));
      if (index >= heading.length) {
        window.clearInterval(typingTimer);
        setTypingComplete(true);
        descriptionTimer = window.setTimeout(() => setDescriptionVisible(true), 180);
      }
    }, 55);

    return () => {
      window.clearInterval(typingTimer);
      window.clearTimeout(descriptionTimer);
    };
  }, [heading, lang]);

  return (
    <>
      <section className="services-hero-frame" aria-labelledby="services-hero-title">
        <div className="services-hero">
          <img
            src="/images/services-cargo-hero.webp"
            srcSet="/images/services-cargo-hero-sm.webp 800w, /images/services-cargo-hero.webp 1600w"
            sizes="100vw"
            alt=""
            className="services-hero__background"
            width="1600"
            height="898"
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
          />
          <div className="services-hero__overlay" aria-hidden="true" />
          <div className="services-hero__content">
            <div className="services-hero__card">
              <p className="services-hero__eyebrow">{t('services.heroEyebrow')}</p>
              <h1 id="services-hero-title" className="services-hero__heading">
                {typedHeading}
                {!typingComplete && <span className="services-hero__caret" aria-hidden="true" />}
              </h1>
              <p className={`services-hero__description${descriptionVisible ? ' is-visible' : ''}`}>
                {t('services.heroDescription')}
              </p>

              <nav
                className={`services-hero__nav${descriptionVisible ? ' is-visible' : ''}`}
                aria-label={lang === 'ar' ? 'روابط الخدمات السريعة' : 'Freight services quick navigation'}
              >
                {QUICK_SERVICES.map((svc) => {
                  const isActive = activeService === svc.id;
                  const label = messages?.services?.items?.[svc.id]?.label || svc.id;
                  return (
                    <a
                      key={svc.id}
                      href={`#${svc.hash}`}
                      className={`services-hero__nav-link${isActive ? ' is-active' : ''}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        setActiveService(svc.id);
                        scrollToService(svc, 'smooth');
                      }}
                    >
                      <span className="services-hero__nav-dot" aria-hidden="true" />
                      <span>{label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </section>

      <ServicesJourney onActiveServiceChange={setActiveService} />
    </>
  );
}
