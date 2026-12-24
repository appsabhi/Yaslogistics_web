import { lazy, Suspense, useRef, useState } from 'react';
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

const GLOBAL_CORRIDORS = [
  {
    id: 'gcc',
    label: 'Regional GCC',
    summary: 'Cross-border road transport and regional sea-air coordination connecting Saudi Arabia with Gulf markets.',
    top: '46.5%',
    left: '59.8%',
    arc: 'M 114 30.6 Q 117 27.5 119.6 31.0',
  },
  {
    id: 'europe',
    label: 'Europe',
    summary: 'Coordinated ocean container sailings and priority air freight linking European commercial hubs with KSA.',
    top: '24.5%',
    left: '49.5%',
    arc: 'M 114 30.6 Q 108 18 99.0 16.3',
  },
  {
    id: 'asia',
    label: 'Asia-Pacific',
    summary: 'Structured FCL/LCL maritime shipments and express air cargo bridging Asian manufacturing corridors to the Kingdom.',
    top: '38.5%',
    left: '77.0%',
    arc: 'M 114 30.6 Q 134 19 154.0 25.6',
  },
  {
    id: 'americas',
    label: 'North America',
    summary: 'Transatlantic air and sea freight coordination supported by pre-arrival customs documentation.',
    top: '35.0%',
    left: '24.0%',
    arc: 'M 114 30.6 Q 82 5 48.0 23.3',
  },
  {
    id: 'africa',
    label: 'Africa & Red Sea',
    summary: 'Maritime and air cargo connectivity across Red Sea and East/North African trade routes.',
    top: '60.0%',
    left: '55.5%',
    arc: 'M 114 30.6 Q 110 35 111.0 40.0',
  },
];

const GLOBAL_NOTES = [
  {
    num: '01',
    title: 'Cross-Border Reach',
    desc: 'Connecting Saudi Arabia with international commercial origins and destinations across major trade lanes.',
  },
  {
    num: '02',
    title: 'Multi-Modal Links',
    desc: 'Coordinating road, sea, and air freight pathways into one aligned international movement.',
  },
  {
    num: '03',
    title: 'Clearance Readiness',
    desc: 'Preparing structured import and export documentation ahead of arrival for smooth release.',
  },
];

export default function About() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const [activeCap, setActiveCap] = useState('one-team');
  const heroRef = useRef(null);
  const mosaicRef = useRef(null);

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
                  src="/images/about-hanging-container.png"
                  alt="YAS Logistics green corrugated shipping container suspended by a crane hook"
                  className="ab-hero__container-img"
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
                src="/images/cargo-ship-and-crane-at-port.png"
                alt="Cargo ship with a port crane handling a shipping container"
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

      {/* 3. Global Connectivity — Editorial Dotted World Map Atlas */}
      <section className="ab-world" aria-label="YAS Logistics international connectivity">
        <div className="container">
          <div className="ab-world__head">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            >
              <span className="ab-label">{ar ? 'الاتصال العالمي' : 'Global Connectivity'}</span>
              <h2 className="ab-world__title">
                {ar ? 'اتصال دولي.' : 'Connected internationally.'}
                <span className="ab-world__accent">{ar ? ' منسق من المملكة.' : ' Coordinated from KSA.'}</span>
              </h2>
            </motion.div>

            <motion.p
              className="ab-world__lead"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE_OUT_EXPO }}
            >
              {ar
                ? 'تربط ياس للخدمات اللوجستية المملكة بالأسواق التجارية عالميًا، وتنسق الشحن البري والبحري والجوي والوثائق الجمركية عبر الممرات الدولية.'
                : 'YAS Logistics KSA links businesses in the Kingdom with commercial markets worldwide — aligning road, sea, air, and customs documentation across international freight corridors.'}
            </motion.p>
          </div>

          <motion.div
            className="ab-world__stage"
            initial={{ opacity: 0, clipPath: 'inset(0 10% 0 10%)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0 0% 0 0%)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.05, ease: EASE_OUT_EXPO }}
          >
            <div className="ab-world__canvas">
              <motion.img
                src="/images/yas-dotted-world-map.png"
                alt="Dotted green world map illustrating YAS Logistics international connectivity"
                className="ab-world__img"
                initial={{ scale: 1.04 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.25, ease: EASE_OUT_EXPO }}
                loading="lazy"
                decoding="async"
              />

              <svg
                className="ab-world__arcs"
                viewBox="0 0 200 66.6"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="abRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#006B3F" />
                    <stop offset="50%" stopColor="#27B52B" />
                    <stop offset="100%" stopColor="#071A2E" />
                  </linearGradient>
                </defs>

                {/* Ultra-fine concentric compass rings centered on KSA */}
                <g fill="none" stroke="#006B3F" strokeOpacity="0.11" strokeWidth="0.22">
                  <circle cx="114" cy="30.6" r="14" strokeDasharray="1.2 1.8" />
                  <circle cx="114" cy="30.6" r="28" strokeDasharray="0.8 2.2" />
                  <circle cx="114" cy="30.6" r="46" strokeDasharray="1.6 2.8" />
                  <circle cx="114" cy="30.6" r="68" strokeOpacity="0.06" />
                </g>

                {/* Delicate tapered trade corridors + traveling chevron pulses */}
                {GLOBAL_CORRIDORS.map((c, idx) => {
                  const pid = `ab-corridor-${c.id}`;
                  return (
                    <g key={c.id}>
                      <path
                        id={pid}
                        d={c.arc}
                        fill="none"
                        stroke="rgba(7, 26, 46, 0.14)"
                        strokeWidth="0.28"
                        strokeDasharray="1 1.6"
                      />
                      <motion.path
                        d={c.arc}
                        fill="none"
                        stroke="url(#abRouteGrad)"
                        strokeWidth="0.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{
                          duration: 1.2,
                          delay: 0.2 + idx * 0.12,
                          ease: EASE_OUT_EXPO,
                        }}
                      />
                      {/* Oriented mini-chevron gliding smoothly along the exact route */}
                      <g className="ab-world__signal">
                        <polygon points="-1.1,-0.65 1.15,0 -1.1,0.65 -0.55,0" fill="#071A2E" />
                        <animateMotion
                          dur={`${3.6 + idx * 0.5}s`}
                          repeatCount="indefinite"
                          begin={`${idx * 0.4}s`}
                          rotate="auto"
                        >
                          <mpath href={`#${pid}`} />
                        </animateMotion>
                      </g>
                    </g>
                  );
                })}
              </svg>

              {/* KSA Hub Beacon */}
              <div className="ab-world__hub" style={{ top: '46.0%', left: '57.0%' }}>
                <span className="ab-world__pulse" aria-hidden="true" />
                <span className="ab-world__pulse ab-world__pulse--delay" aria-hidden="true" />
                <span className="ab-world__hub-dot" />
                <span className="ab-world__hub-label">KSA</span>
              </div>

              {/* Clean typographic markers positioned in open space */}
              {GLOBAL_CORRIDORS.map((c) => (
                <div
                  key={c.id}
                  style={{ top: c.top, left: c.left }}
                  className={`ab-world__marker ab-world__marker--${c.id}`}
                >
                  <span className="ab-world__marker-dot" aria-hidden="true" />
                  <span className="ab-world__marker-label">
                    {ar
                      ? ({ gcc: 'الخليج', europe: 'أوروبا', asia: 'آسيا والمحيط الهادئ', americas: 'أمريكا الشمالية', africa: 'إفريقيا والبحر الأحمر' }[c.id])
                      : (c.id === 'gcc' ? 'GCC' : c.label)}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="ab-world__notes">
            {GLOBAL_NOTES.map((note, idx) => (
              <motion.div
                key={note.num}
                className="ab-world__note"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
              >
                <span className="ab-world__note-num">{note.num}</span>
                <h3 className="ab-world__note-title">
                  {ar
                    ? ({ '01': 'امتداد عبر الحدود', '02': 'روابط متعددة الوسائط', '03': 'جاهزية التخليص' }[note.num])
                    : note.title}
                </h3>
                <p className="ab-world__note-desc">
                  {ar
                    ? ({
                        '01': 'ربط المملكة بأصول ووجهات تجارية دولية عبر الممرات التجارية الرئيسية.',
                        '02': 'تنسيق مسارات الشحن البري والبحري والجوي في حركة دولية واحدة منسقة.',
                        '03': 'إعداد وثائق الاستيراد والتصدير مسبقًا لضمان انسيابية وصول الشحنات.',
                      }[note.num])
                    : note.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={<div style={{ height: '100vh', background: '#061817' }} />}>
        <AboutThreeContainerCTA />
      </Suspense>
    </div>
  );
}