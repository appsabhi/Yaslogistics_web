import { useEffect, useState } from 'react';
import ServicesJourney from '../components/ServicesJourney';
import { useLanguage } from '../context/LanguageContext';
import './Services.css';

export default function Services() {
  const { lang, t } = useLanguage();
  const heading = t('services.heroHeading');
  const [typedHeading, setTypedHeading] = useState('');
  const [typingComplete, setTypingComplete] = useState(false);
  const [descriptionVisible, setDescriptionVisible] = useState(false);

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
            </div>
          </div>
        </div>
      </section>

      <ServicesJourney />
    </>
  );
}
