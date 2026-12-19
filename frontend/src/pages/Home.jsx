import { lazy, Suspense, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Globe, MapPin } from 'lucide-react';
import Button from '../components/Button';
import { useLanguage } from '../context/LanguageContext';
import './Home.css';

const ContainerWorldCanvas = lazy(() =>
  import('../components/ContainerWorld/ContainerWorldCanvas')
);

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const EASE_GRAVITY_FALL = [0.22, 1, 0.36, 1];

const HERO_FALL_SLICES = [
  { id: 'left', className: 'k-hero-slice--left', delay: 0.15 },
  { id: 'center', className: 'k-hero-slice--center', delay: 0.65 },
  { id: 'right', className: 'k-hero-slice--right', delay: 1.15 },
];

const CLIENT_SLOTS = [
  { id: 'p1', label: 'Partner Logo 01' },
  { id: 'p2', label: 'Partner Logo 02' },
  { id: 'p3', label: 'Partner Logo 03' },
  { id: 'p4', label: 'Partner Logo 04' },
  { id: 'p5', label: 'Partner Logo 05' },
  { id: 'p6', label: 'Partner Logo 06' },
];

const HOME_COPY = {
  en: {
    heroLine1: 'Global Logistics,',
    heroLine2: 'Delivered Worldwide.',
    heroLead:
      'Sea, land, and air freight connecting Saudi Arabia with global markets—backed by seamless customs clearance from port to doorstep.',
    heroPrimaryCta: 'Explore Services',
    heroSecondaryCta: 'Request a Quote',

    introEyebrow: 'Who We Are',
    introHeading: 'Your strategic freight partner linking Saudi Arabia to global commerce.',
    introBody:
      'YAS Logistics KSA coordinates road transport, ocean freight, air cargo, and customs clearance under one accountable operations desk. Whether moving commercial cargo across the Kingdom or across continents, we keep every shipment aligned with your schedule.',
    introCta: 'About YAS Logistics',
    introPoints: [
      { title: 'Multimodal Coordination', desc: 'Road, sea, and air freight managed seamlessly.' },
      { title: 'Customs Readiness', desc: 'Structured import and export clearance support.' },
      { title: 'International Reach', desc: 'Trade lanes linking KSA with global hubs.' },
    ],

    worldHeading: 'Connecting Saudi Arabia to global trade corridors',
    worldIntro:
      'Select a global trade region to view how our freight and customs network links international origins and destinations with the Kingdom.',
    worldRegions: [
      {
        id: 'gcc',
        name: 'Middle East & GCC',
        summary:
          'Direct cross-border road transport and regional sea-air links connecting Saudi Arabia with neighboring Gulf markets.',
        modes: 'Road Services · Customs Clearance · Regional Freight',
        coords: { top: '53%', left: '61%' },
        arc: 'M 58 49 Q 60 47 61 53',
      },
      {
        id: 'europe',
        name: 'Europe',
        summary:
          'Coordinated ocean container lanes and priority air freight connecting major European industrial hubs with Saudi gateways.',
        modes: 'Sea Freight · Air Freight · Import Clearance',
        coords: { top: '28%', left: '49%' },
        arc: 'M 58 49 Q 51 34 49 28',
      },
      {
        id: 'asia',
        name: 'Asia-Pacific',
        summary:
          'High-volume FCL/LCL ocean shipments and express air cargo linking Asian manufacturing centers to the Kingdom.',
        modes: 'Sea Freight · Air Freight · Customs Clearance',
        coords: { top: '44%', left: '78%' },
        arc: 'M 58 49 Q 69 38 78 44',
      },
      {
        id: 'americas',
        name: 'North America',
        summary:
          'End-to-end transatlantic freight forwarding and customs preparation for commercial and industrial cargo.',
        modes: 'Air Freight · Sea Freight · Documentation',
        coords: { top: '33%', left: '22%' },
        arc: 'M 58 49 Q 40 24 22 33',
      },
      {
        id: 'africa',
        name: 'Africa & Red Sea',
        summary:
          'Maritime and air cargo connectivity across Red Sea and East/North African trade corridors.',
        modes: 'Sea Freight · Air Freight · Transit Support',
        coords: { top: '62%', left: '51%' },
        arc: 'M 58 49 Q 53 56 51 62',
      },
    ],

    servicesEyebrow: 'THE WORLD INSIDE A CONTAINER',
    servicesHeading: 'One Container. Multiple Connections.',
    servicesSub:
      'From overland freight to international sea, air, and customs clearance—scroll to step inside a connected logistics world.',
    servicesCta: 'Explore All Services',
    machineScenes: [
      {
        id: 'intro',
        num: '01',
        tag: '01 — INTRODUCTION',
        title: 'One Container. Multiple Connections.',
        detail:
          'A single standardized unit engineered to move seamlessly across road, ocean, air, and regulatory borders.',
        image: '/images/machine-container.png',
      },
      {
        id: 'road',
        num: '02',
        tag: '02 — ROAD FREIGHT',
        title: 'Road Freight',
        detail:
          'Heavy cargo trucks and dedicated fleets connecting Saudi industrial hubs and cross-border overland corridors.',
        image: '/images/machine-truck.png',
      },
      {
        id: 'sea',
        num: '03',
        tag: '03 — SEA FREIGHT',
        title: 'Sea Freight',
        detail:
          'Coordinated ocean container shipping linking international maritime ports with Saudi gateways.',
        image: '/images/machine-ship.png',
      },
      {
        id: 'air',
        num: '04',
        tag: '04 — AIR FREIGHT',
        title: 'Air Freight',
        detail:
          'Priority cargo aircraft operations delivering time-critical shipments across global air corridors.',
        image: '/images/machine-plane.png',
      },
      {
        id: 'customs',
        num: '05',
        tag: '05 — CUSTOMS CLEARANCE',
        title: 'Customs Clearance',
        detail:
          'Layered shipping documentation, inspection coordination, and regulatory clearance for smooth cargo release.',
        image: '/images/machine-docs.png',
      },
    ],

    clientsHeading: 'Trusted by commercial and industrial partners',
    clientsNote: 'Client logo placeholders — ready for your partner brand marks.',

    finalHeading: 'Move your next shipment with certainty.',
    finalText:
      'Share your cargo requirements and target schedule with our team to discuss a suitable logistics solution.',
    finalPrimaryCta: 'Start a Shipment Inquiry',
  },
  ar: {
    heroLine1: 'لوجستيات عالمية،',
    heroLine2: 'تصل إلى كل مكان.',
    heroLead:
      'خدمات الشحن البحري والبري والجوي التي تربط المملكة بالأسواق العالمية، مع تخليص جمركي سلس من الميناء إلى باب المستلم.',
    heroPrimaryCta: 'استكشف الخدمات',
    heroSecondaryCta: 'اطلب عرض سعر',

    introEyebrow: 'من نحن',
    introHeading: 'شريكك اللوجستي الاستراتيجي لربط المملكة بالتجارة العالمية.',
    introBody:
      'تنسّق ياس للخدمات اللوجستية السعودية النقل البري والشحن البحري والشحن الجوي والتخليص الجمركي تحت إدارة تشغيلية واحدة مسؤولة، لضمان انسيابية شحناتك محلياً ودولياً وفق جدولك الزمني.',
    introCta: 'عن ياس للخدمات اللوجستية',
    introPoints: [
      { title: 'تنسيق متعدد الوسائط', desc: 'إدارة متكاملة للشحن البري والبحري والجوي.' },
      { title: 'جاهزية جمركية', desc: 'دعم منظم لتخليص الواردات والصادرات.' },
      { title: 'امتداد دولي', desc: 'مسارات تجارية تربط المملكة بالمراكز العالمية.' },
    ],

    worldHeading: 'ربط المملكة العربية السعودية بممرات التجارة العالمية',
    worldIntro:
      'اختر منطقة تجارية عالمية للاطلاع على كيفية ربط شبكتنا للشحن والتخليص الجمركي بين الأسواق الدولية والمملكة.',
    worldRegions: [
      {
        id: 'gcc',
        name: 'الشرق الأوسط والخليج',
        summary:
          'نقل بري مباشر عبر الحدود وروابط بحرية وجوية إقليمية تربط المملكة بأسواق الخليج والمنطقة.',
        modes: 'النقل البري · التخليص الجمركي · الشحن الإقليمي',
        coords: { top: '53%', left: '61%' },
        arc: 'M 58 49 Q 60 47 61 53',
      },
      {
        id: 'europe',
        name: 'أوروبا',
        summary:
          'مسارات شحن حاويات بحرية وشحن جوي عاجل تربط المراكز الصناعية الأوروبية ببوابات المملكة.',
        modes: 'الشحن البحري · الشحن الجوي · تخليص الواردات',
        coords: { top: '28%', left: '49%' },
        arc: 'M 58 49 Q 51 34 49 28',
      },
      {
        id: 'asia',
        name: 'آسيا والمحيط الهادئ',
        summary:
          'شحنات حاويات كاملة ومجزأة وشحن جوي سريع يربط مراكز التصنيع الآسيوية بالمملكة.',
        modes: 'الشحن البحري · الشحن الجوي · التخليص الجمركي',
        coords: { top: '44%', left: '78%' },
        arc: 'M 58 49 Q 69 38 78 44',
      },
      {
        id: 'americas',
        name: 'أمريكا الشمالية',
        summary:
          'خدمات شحن دولية وإعداد جمركي متكامل للبضائع التجارية والصناعية عبر الأطلسي.',
        modes: 'الشحن الجوي · الشحن البحري · التوثيق الجمركي',
        coords: { top: '33%', left: '22%' },
        arc: 'M 58 49 Q 40 24 22 33',
      },
      {
        id: 'africa',
        name: 'أفريقيا والبحر الأحمر',
        summary:
          'ربط بحري وجوي فعال عبر ممرات البحر الأحمر وشرق وشمال أفريقيا.',
        modes: 'الشحن البحري · الشحن الجوي · دعم العبور',
        coords: { top: '62%', left: '51%' },
        arc: 'M 58 49 Q 53 56 51 62',
      },
    ],

    servicesEyebrow: 'العالم داخل حاوية',
    servicesHeading: 'حاوية واحدة. روابط متعددة.',
    servicesSub:
      'من النقل البري إلى الشحن البحري والجوي والتخليص الجمركي—مرر لأسفل لتدخل عالماً لوجستياً متكاملاً.',
    servicesCta: 'استكشف كافة الخدمات',
    machineScenes: [
      {
        id: 'intro',
        num: '01',
        tag: '01 — المقدمة',
        title: 'حاوية واحدة. روابط متعددة.',
        detail:
          'وحدة شحن قياسية مصممة للانتقال بسلاسة عبر الطرق البرية والممرات البحرية والجوية والحدود الجمركية.',
        image: '/images/machine-container.png',
      },
      {
        id: 'road',
        num: '02',
        tag: '02 — الشحن البري',
        title: 'الشحن البري',
        detail:
          'شاحنات ثقيلة وأساطيل مخصصة تربط المراكز الصناعية في المملكة والممرات البرية الإقليمية.',
        image: '/images/machine-truck.png',
      },
      {
        id: 'sea',
        num: '03',
        tag: '03 — الشحن البحري',
        title: 'الشحن البحري',
        detail:
          'شحن حاويات بحري منسق يربط الموانئ العالمية ببوابات المملكة البحرية.',
        image: '/images/machine-ship.png',
      },
      {
        id: 'air',
        num: '04',
        tag: '04 — الشحن الجوي',
        title: 'الشحن الجوي',
        detail:
          'عمليات شحن جوي عاجلة لنقل الشحنات الحساسة للوقت عبر الممرات الجوية العالمية.',
        image: '/images/machine-plane.png',
      },
      {
        id: 'customs',
        num: '05',
        tag: '05 — التخليص الجمركي',
        title: 'التخليص الجمركي',
        detail:
          'مستندات شحن منظمة وتنسيق الفحص والإفراج الجمركي لضمان انسيابية البضائع.',
        image: '/images/machine-docs.png',
      },
    ],

    clientsHeading: 'شركاء وثقوا في خدماتنا التجارية والصناعية',
    clientsNote: 'أماكن مخصصة لشعارات عملائكم وشركائكم.',

    finalHeading: 'انقل شحنتك القادمة بكل ثقة.',
    finalText:
      'شاركنا متطلبات شحنتك والجدول الزمني المستهدف لمناقشة الحل اللوجستي الأنسب لأعمالك.',
    finalPrimaryCta: 'ابدأ طلب شحن',
  },
};

function JourneyServicesSection({ copy }) {
  const containerRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextIdx =
      latest < 0.19 ? 0 : latest < 0.41 ? 1 : latest < 0.63 ? 2 : latest < 0.83 ? 3 : 4;
    setActiveIdx((prev) => (prev !== nextIdx ? nextIdx : prev));
  });

  const o0 = useTransform(scrollYProgress, [0, 0.16, 0.21], [1, 1, 0]);
  const o1 = useTransform(scrollYProgress, [0.18, 0.24, 0.38, 0.43], [0, 1, 1, 0]);
  const o2 = useTransform(scrollYProgress, [0.4, 0.46, 0.6, 0.65], [0, 1, 1, 0]);
  const o3 = useTransform(scrollYProgress, [0.62, 0.68, 0.8, 0.85], [0, 1, 1, 0]);
  const o4 = useTransform(scrollYProgress, [0.82, 0.87, 1], [0, 1, 1]);
  const textOpacities = [o0, o1, o2, o3, o4];

  const handleStageSelect = (idx) => {
    setActiveIdx(idx);
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const totalScrollable = containerRef.current.offsetHeight - window.innerHeight;
    if (totalScrollable <= 0) return;
    const targets = [0.05, 0.31, 0.53, 0.74, 0.94];
    const targetY = window.scrollY + rect.top + totalScrollable * targets[idx];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <section className="world-container-section">
      {/* Desktop 3D Scroll-Driven Experience */}
      <div ref={containerRef} className="wc-scroll">
        <div className="wc-sticky">
          <div className="wc-canvas-wrap" aria-hidden="true">
            <Suspense fallback={<div className="wc-canvas-fallback" />}>
              <ContainerWorldCanvas scrollProgress={scrollYProgress} />
            </Suspense>
          </div>

          <div className="container wc-overlay">
            <div className="wc-hud">
              <div className="wc-nav" role="tablist" aria-label="The World Inside A Container">
                {copy.machineScenes.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={activeIdx === idx}
                    onClick={() => handleStageSelect(idx)}
                    className={`wc-step ${activeIdx === idx ? 'wc-step--active' : ''}`}
                  >
                    {scene.num}
                  </button>
                ))}
              </div>

              <div className="wc-copy-stack">
                {copy.machineScenes.map((scene, idx) => (
                  <motion.div
                    key={scene.id}
                    className="wc-copy-item"
                    style={{
                      opacity: textOpacities[idx],
                      pointerEvents: activeIdx === idx ? 'auto' : 'none',
                    }}
                  >
                    <span className="wc-eyebrow">{scene.tag}</span>
                    <h2 className="wc-title">{scene.title}</h2>
                    <div className="wc-rule" />
                    <p className="wc-sub">{scene.detail}</p>
                    {idx === 4 && (
                      <div className="wc-cta">
                        <Button to="/services" variant="accent" size="md">
                          {copy.servicesCta}
                          <ArrowRight size={16} />
                        </Button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightweight Mobile & Reduced-Motion Alternative */}
      <div className="container wc-mobile">
        <div className="wc-mobile__head">
          <span className="wc-eyebrow">{copy.servicesEyebrow}</span>
          <h2 className="wc-title">{copy.servicesHeading}</h2>
          <p className="wc-sub">{copy.servicesSub}</p>
        </div>

        <div className="wc-mobile__list">
          {copy.machineScenes.map((scene) => (
            <article key={scene.id} className="wc-mobile__card">
              <div className="wc-mobile__media">
                <img src={scene.image} alt={scene.title} className="wc-mobile__img" />
              </div>
              <div className="wc-mobile__body">
                <span className="wc-eyebrow">{scene.tag}</span>
                <h3 className="wc-mobile__title">{scene.title}</h3>
                <p className="wc-sub">{scene.detail}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="wc-mobile__cta">
          <Button to="/services" variant="accent" size="md">
            {copy.servicesCta}
            <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { lang } = useLanguage();
  const copy = HOME_COPY[lang];

  const [heroAssembled, setHeroAssembled] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [activeRegionId, setActiveRegionId] = useState('europe');

  const activeRegion =
    copy.worldRegions.find((r) => r.id === activeRegionId) || copy.worldRegions[0];

  const renderHeroLayer = (isInteractive) => (
    <div
      className="k-hero__layer"
      aria-hidden={!isInteractive || undefined}
      style={!isInteractive ? { pointerEvents: 'none' } : undefined}
    >
      <div className="k-hero__backdrop" aria-hidden="true">
        <img
          src="/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.jpg"
          alt=""
          className="k-hero__photo"
        />
        <div className="k-hero__vignette" />
      </div>

      <div className="container k-hero__inner">
        <div className="k-hero__content">
          <h1 className="k-hero__title">
            <span className="k-hero__line k-hero__line--1">{copy.heroLine1}</span>
            <span className="k-hero__line k-hero__line--2">{copy.heroLine2}</span>
          </h1>

          <p className="k-hero__lead">{copy.heroLead}</p>

          <div className="k-hero__actions">
            <Button
              to="/services"
              variant="accent"
              size="lg"
              className="k-hero__btn-primary"
              tabIndex={isInteractive ? undefined : -1}
            >
              {copy.heroPrimaryCta}
              <ArrowRight size={18} />
            </Button>
            <Button
              to="/contact"
              variant="ghost-light"
              size="lg"
              className="k-hero__btn-secondary"
              tabIndex={isInteractive ? undefined : -1}
            >
              {copy.heroSecondaryCta}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="home">
      {/* 1. Framed Cinematic Hero (Preserved) */}
      <section className="k-hero-frame">
        <div className="k-hero">
          {heroAssembled ? (
            renderHeroLayer(true)
          ) : (
            <>
              {HERO_FALL_SLICES.map((slice, index) => (
                <motion.div
                  key={slice.id}
                  className={`k-hero-slice ${slice.className}`}
                  initial={{ y: '-100%' }}
                  animate={{ y: '0%' }}
                  transition={{
                    duration: 1.25,
                    delay: slice.delay,
                    ease: EASE_GRAVITY_FALL,
                  }}
                  onAnimationComplete={
                    index === HERO_FALL_SLICES.length - 1
                      ? () => setHeroAssembled(true)
                      : undefined
                  }
                >
                  {renderHeroLayer(index === 0)}
                </motion.div>
              ))}
            </>
          )}
        </div>
      </section>

      {/* 2. Creative Company Intro Section (Y-Chevron Brand Geometry) */}
      <motion.section
        className="intro-section"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
      >
        <div className="container intro-section__grid">
          <div className="intro-section__copy">
            <span className="intro-section__eyebrow">{copy.introEyebrow}</span>
            <h2 className="intro-section__heading">{copy.introHeading}</h2>
            <p className="intro-section__body">{copy.introBody}</p>

            <div className="intro-points">
              {copy.introPoints.map((pt) => (
                <div key={pt.title} className="intro-point">
                  <h3 className="intro-point__title">{pt.title}</h3>
                  <p className="intro-point__desc">{pt.desc}</p>
                </div>
              ))}
            </div>

            <Button to="/about" variant="secondary" size="md">
              {copy.introCta}
              <ArrowRight size={16} />
            </Button>
          </div>

          {/* Sculpted Y-Chevron Layered Visual Composition */}
          <div className="intro-visual" aria-hidden="true">
            <div className="intro-visual__shadow-wing intro-visual__shadow-wing--deep" />
            <div className="intro-visual__shadow-wing intro-visual__shadow-wing--bright" />
            <div className="intro-visual__frame">
              <img
                src="/images/business-partners-checking-signing-document.jpg"
                alt=""
                className="intro-visual__img"
              />
              <div className="intro-visual__scrim" />
              <div className="intro-visual__chevron-badge">
                <span className="intro-visual__bar intro-visual__bar--1" />
                <span className="intro-visual__bar intro-visual__bar--2" />
                <span className="intro-visual__bar intro-visual__bar--3" />
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3. Premium Simple Worldwide Map Section */}
      <motion.section
        className="world-section"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
      >
        <div className="container world-stage">
          <div className="world-map">
            <img
              src="/images/high-tech-view-futuristic-earth.jpg"
              alt="Global trade network connecting Saudi Arabia worldwide"
              className="world-map__img"
            />
            <div className="world-map__scrim" aria-hidden="true" />

            <svg
              className="world-map__arcs"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {copy.worldRegions.map((region) => {
                const isActive = region.id === activeRegion.id;
                return (
                  <motion.path
                    key={region.id}
                    d={region.arc}
                    fill="none"
                    stroke={isActive ? '#27B52B' : 'rgba(139, 209, 109, 0.28)'}
                    strokeWidth={isActive ? '0.6' : '0.3'}
                    strokeDasharray={isActive ? 'none' : '1.2 1.2'}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
                  />
                );
              })}
            </svg>

            {/* Minimal KSA Origin Dot */}
            <div className="world-origin" style={{ top: '49%', left: '58%' }}>
              <span className="world-origin__dot" />
              <span className="world-origin__label">KSA</span>
            </div>

            {/* Minimal Region Nodes */}
            {copy.worldRegions.map((region) => {
              const isActive = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  style={{ top: region.coords.top, left: region.coords.left }}
                  className={`world-node ${isActive ? 'world-node--active' : ''}`}
                  onClick={() => setActiveRegionId(region.id)}
                  aria-label={region.name}
                  aria-pressed={isActive}
                >
                  <span className="world-node__dot" aria-hidden="true" />
                  <span className="world-node__label">{region.name}</span>
                </button>
              );
            })}
          </div>

          <div className="world-panel">
            <h2 className="world-section__heading">{copy.worldHeading}</h2>
            <p className="world-section__intro">{copy.worldIntro}</p>

            <div className="world-list" role="tablist" aria-label="Global trade regions">
              {copy.worldRegions.map((region) => {
                const isActive = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`world-row ${isActive ? 'world-row--active' : ''}`}
                    onClick={() => setActiveRegionId(region.id)}
                  >
                    <Globe size={16} className="world-row__icon" />
                    <span>{region.name}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${lang}-${activeRegion.id}`}
                className="world-brief"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              >
                <p className="world-brief__summary">{activeRegion.summary}</p>
                <span className="world-brief__modes">{activeRegion.modes}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.section>

      {/* 4. Scroll-Scrubbed Journey Services Section */}
      <JourneyServicesSection copy={copy} />

      {/* 5. Clients Logo Strip */}
      <section className="clients-section">
        <div className="container">
          <div className="clients-section__head">
            <h2 className="clients-section__heading">{copy.clientsHeading}</h2>
            <p className="clients-section__note">{copy.clientsNote}</p>
          </div>

          <div className="clients-grid">
            {CLIENT_SLOTS.map((slot) => (
              <div key={slot.id} className="client-slot">
                <MapPin size={16} className="client-slot__mark" aria-hidden="true" />
                <span>{slot.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Final CTA Section (Preserved) */}
      <motion.section
        className="portal-section"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <div className="container portal-section__grid">
          <div className="portal-section__copy">
            <h2 className="portal-section__heading">{copy.finalHeading}</h2>
            <p className="portal-section__text">{copy.finalText}</p>
          </div>
          <div className="portal-section__actions">
            <Button to="/contact" variant="accent" size="lg">
              {copy.finalPrimaryCta}
              <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
