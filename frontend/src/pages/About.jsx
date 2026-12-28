import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FileCheck2, Plane, Ship, Truck } from 'lucide-react';
import MissionVision from '../components/MissionVision';
import YasApproach from '../components/YasApproach';
import { useLanguage } from '../context/LanguageContext';
import './About.css';

const AboutThreeContainerCTA = lazy(() =>
  import('../components/AboutThreeContainerCTA'),
);

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const CHAPTERS = [
  {
    idx: '01',
    title: 'International Scope',
    text: 'YAS Logistics KSA links the Kingdom of Saudi Arabia with international commercial markets across road, sea, and air freight corridors.',
    image: '/images/aerial-view-container-cargo-ship-sea.jpg',
    alt: 'Aerial view of a container vessel sailing across international waters',
  },
  {
    idx: '02',
    title: 'One Operations Desk',
    text: 'Rather than splitting carriers, schedules, and compliance across disconnected teams, we coordinate each stage within a single accountable workflow.',
    image: '/images/business-partners-checking-signing-document.jpg',
    alt: 'Operations team reviewing logistics and customs documentation',
  },
  {
    idx: '03',
    title: 'Clarity Ahead of Arrival',
    text: 'Structured import and export documentation is prepared early so cargo transitions smoothly through customs and final handover.',
    image:
      '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg',
    alt: 'Container vessel docked at an international deep-water freight harbor',
  },
];

const WORKFLOW_QUAD = [
  {
    num: '01',
    title: 'Cargo & Timing',
    desc: 'Aligning cargo profile, origin, destination, and commercial schedule before movement begins.',
  },
  {
    num: '02',
    title: 'Mode & Corridor',
    desc: 'Coordinating road, sea, or air freight pathways suited to each shipment across international lanes.',
  },
  {
    num: '03',
    title: 'Documentation',
    desc: 'Reviewing compliance paperwork and customs filings ahead of arrival to keep shipments moving.',
  },
  {
    num: '04',
    title: 'Handover',
    desc: 'Clear status updates from departure through clearance and final destination delivery.',
  },
];

const MARQUEE_ITEMS = [
  'Road Freight',
  'Sea Freight',
  'Air Freight',
  'Customs Clearance',
  'Saudi Arabia',
  'International Corridors',
];

export default function About() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const [activeCap, setActiveCap] = useState('one-team');
  const heroRef = useRef(null);
  const mosaicRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const src =
      window.innerWidth <= 768
        ? '/images/yas-about-container-reference-sm.webp'
        : '/images/yas-about-container-reference.webp';
    const preloadImg = new Image();
    preloadImg.decoding = 'async';
    preloadImg.src = src;
    return () => {
      preloadImg.onload = null;
      preloadImg.onerror = null;
    };
  }, []);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const containerY = useTransform(heroScroll, [0, 1], ['0%', '14%']);
  const wordmarkY = useTransform(heroScroll, [0, 1], ['0%', '-10%']);

  const { scrollYProgress: mosaicScroll } = useScroll({
    target: mosaicRef,
    offset: ['start end', 'end start'],
  });
  const colUp = useTransform(mosaicScroll, [0, 1], ['5%', '-5%']);
  const colDown = useTransform(mosaicScroll, [0, 1], ['-4%', '4%']);

  return (
    <div className="ab">
      {/* 1. Framed Suspended-Container Hero (Wordmark Behind + Container Overflowing Bottom) */}
      <section ref={heroRef} className="ab-hero-frame">
        <div className="ab-hero">
          {/* Atmospheric navy backdrop + rounded frame clipping */}
          <div className="ab-hero__bg" aria-hidden="true">
            <div className="ab-hero__glow" />
          </div>

          {/* Monumental gradient wordmark BEHIND the container (fades up on load) */}
          <motion.div
            className="ab-hero__wordmark-wrap"
            style={{ y: wordmarkY }}
            aria-hidden="true"
          >
            <motion.span
              className="ab-hero__wordmark"
              initial={{ opacity: 0, y: 90 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, ease: EASE_OUT_EXPO }}
            >
              <span>{ar ? 'من' : 'ABOUT'}</span>
              <span>{ar ? 'نحن' : 'US'}</span>
            </motion.span>
          </motion.div>

          {/* Suspended YAS green container hanging from crane hook */}
          <div className="ab-hero__rig">
            <motion.div className="ab-hero__rig-parallax" style={{ y: containerY }}>
              <motion.div
                className="ab-hero__rig-inner"
                initial={{ opacity: 0, y: -220 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.35, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Continuous steel hoist cables extending upward into the YAS logo notch */}
                <div className="ab-hero__cables" aria-hidden="true">
                  <i />
                  <i />
                </div>
                <img
                  src="/images/about-hanging-container.webp"
                  srcSet="/images/about-hanging-container-sm.webp 720w, /images/about-hanging-container.webp 1400w"
                  sizes="(max-width: 780px) 90vw, 900px"
                  alt="YAS Logistics green corrugated shipping container suspended by a crane hook"
                  className="ab-hero__container-img"
                  width="1400"
                  height="887"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                />
                <span className="ab-hero__shadow" aria-hidden="true" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Who we are — restrained editorial introduction */}
      <section id="who-we-are" className="ab-who-story" aria-labelledby="ab-who-story-title">
        <div className="container">
          <div className="ab-who-story__grid">
            <motion.figure
              className="ab-who-story__image"
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
            >
              <img
                src="/images/cargo-ship-and-crane-at-port.webp"
                srcSet="/images/cargo-ship-and-crane-at-port-sm.webp 720w, /images/cargo-ship-and-crane-at-port.webp 1400w"
                sizes="(max-width: 960px) 100vw, 50vw"
                alt="Cargo ship with a port crane handling a shipping container"
                width="1400"
                height="700"
                loading="lazy"
                decoding="async"
              />
            </motion.figure>

            <motion.div
              className="ab-who-story__copy"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, delay: 0.12, ease: EASE_OUT_EXPO }}
            >
              <p className="ab-who-story__eyebrow">{ar ? '01 / من نحن' : '01 / WHO WE ARE'}</p>
              <h2 id="ab-who-story-title">
                <span>{ar ? 'الناس.' : 'PEOPLE.'}</span>
                <span>{ar ? 'الغرض.' : 'PURPOSE.'}</span>
                <span className="ab-who-story__title-accent">{ar ? 'التقدم.' : 'PROGRESS.'}</span>
              </h2>
              <p className="ab-who-story__paragraph">
                {ar
                  ? 'تربط ياس للخدمات اللوجستية الشركات والوجهات من خلال حلول شحن دولية موثوقة. ومع الالتزام بالتواصل الواضح والمسؤولية والتنسيق الموثوق، نجعل الحركة العالمية أبسط وأكثر اتصالاً.'
                  : 'YAS Logistics connects businesses and destinations through dependable international freight solutions. With a commitment to clear communication, accountability and reliable coordination, we make global movement simpler and more connected.'}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <YasApproach />

      {/* Mission & Vision section */}
      <MissionVision />

      <Suspense fallback={<div style={{ height: '100vh', background: '#061817' }} />}>
        <AboutThreeContainerCTA />
      </Suspense>
    </div>
  );
}