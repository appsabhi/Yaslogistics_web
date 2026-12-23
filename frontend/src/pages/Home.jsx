import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import Button from '../components/Button';
import { useLanguage } from '../context/LanguageContext';
import './Home.css';

const ContainerWorldCanvas = lazy(() =>
  import('../components/ContainerWorld/ContainerWorldCanvas')
);
const GlobalCorridorGlobe = lazy(() =>
  import('../components/GlobalCorridorGlobe')
);

const GLOBE_REGIONS = {
  en: [
    { id: 'gcc', label: 'GCC' },
    { id: 'europe', label: 'Europe' },
    { id: 'asia', label: 'Asia-Pacific' },
    { id: 'americas', label: 'N. America' },
    { id: 'africa', label: 'Africa' },
  ],
  ar: [
    { id: 'gcc', label: 'الخليج' },
    { id: 'europe', label: 'أوروبا' },
    { id: 'asia', label: 'آسيا' },
    { id: 'americas', label: 'أمريكا ش.' },
    { id: 'africa', label: 'أفريقيا' },
  ],
};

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
        coords: { top: '61%', left: '65%' },
        arc: 'M 58 49 Q 63 52 65 61',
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
        watermark: 'YAS',
        detail:
          'A single standardized unit engineered to move seamlessly across road, ocean, air, and regulatory borders.',
        image: '/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.jpg',
        bgImage: null,
      },
      {
        id: 'road',
        num: '02',
        tag: '02 — ROAD FREIGHT',
        title: 'Road Freight',
        watermark: 'ROAD',
        detail:
          'Heavy cargo trucks and dedicated fleets connecting Saudi industrial hubs and cross-border overland corridors.',
        image: '/images/truck-with-white-trailer-drives-down-road-with-mountains-background.jpg',
        bgImage: '/images/truck-with-white-trailer-drives-down-road-with-mountains-background.jpg',
      },
      {
        id: 'sea',
        num: '03',
        tag: '03 — SEA FREIGHT',
        title: 'Sea Freight',
        watermark: 'SEA',
        detail:
          'Coordinated ocean container shipping linking international maritime ports with Saudi gateways.',
        image:
          '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg',
        bgImage:
          '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg',
      },
      {
        id: 'air',
        num: '04',
        tag: '04 — AIR FREIGHT',
        title: 'Air Freight',
        watermark: 'AIR',
        detail:
          'Priority cargo aircraft operations delivering time-critical shipments across global air corridors.',
        image: '/images/airplane-track-front-view-generative-ai.jpg',
        bgImage: '/images/airplane-track-front-view-generative-ai.jpg',
      },
      {
        id: 'customs',
        num: '05',
        tag: '05 — CUSTOMS CLEARANCE',
        title: 'Customs Clearance',
        watermark: 'CUSTOMS',
        detail:
          'Layered shipping documentation, inspection coordination, and regulatory clearance for smooth cargo release.',
        image: '/images/business-partners-checking-signing-document.jpg',
        bgImage: '/images/business-partners-checking-signing-document.jpg',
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
        coords: { top: '61%', left: '65%' },
        arc: 'M 58 49 Q 63 52 65 61',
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
        watermark: 'YAS',
        detail:
          'وحدة شحن قياسية مصممة للانتقال بسلاسة عبر الطرق البرية والممرات البحرية والجوية والحدود الجمركية.',
        image: '/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.jpg',
        bgImage: null,
      },
      {
        id: 'road',
        num: '02',
        tag: '02 — الشحن البري',
        title: 'الشحن البري',
        watermark: 'ROAD',
        detail:
          'شاحنات ثقيلة وأساطيل مخصصة تربط المراكز الصناعية في المملكة والممرات البرية الإقليمية.',
        image: '/images/truck-with-white-trailer-drives-down-road-with-mountains-background.jpg',
        bgImage: '/images/truck-with-white-trailer-drives-down-road-with-mountains-background.jpg',
      },
      {
        id: 'sea',
        num: '03',
        tag: '03 — الشحن البحري',
        title: 'الشحن البحري',
        watermark: 'SEA',
        detail:
          'شحن حاويات بحري منسق يربط الموانئ العالمية ببوابات المملكة البحرية.',
        image:
          '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg',
        bgImage:
          '/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg',
      },
      {
        id: 'air',
        num: '04',
        tag: '04 — الشحن الجوي',
        title: 'الشحن الجوي',
        watermark: 'AIR',
        detail:
          'عمليات شحن جوي عاجلة لنقل الشحنات الحساسة للوقت عبر الممرات الجوية العالمية.',
        image: '/images/airplane-track-front-view-generative-ai.jpg',
        bgImage: '/images/airplane-track-front-view-generative-ai.jpg',
      },
      {
        id: 'customs',
        num: '05',
        tag: '05 — التخليص الجمركي',
        title: 'التخليص الجمركي',
        watermark: 'CUSTOMS',
        detail:
          'مستندات شحن منظمة وتنسيق الفحص والإفراج الجمركي لضمان انسيابية البضائع.',
        image: '/images/business-partners-checking-signing-document.jpg',
        bgImage: '/images/business-partners-checking-signing-document.jpg',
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

function JourneyServicesSection({ lang, readyToMount }) {
  const [mountCanvas, setMountCanvas] = useState(false);

  useEffect(() => {
    if (!readyToMount || mountCanvas) return undefined;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setMountCanvas(true), { timeout: 400 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setMountCanvas(true), 80);
    return () => window.clearTimeout(timer);
  }, [readyToMount, mountCanvas]);

  if (!mountCanvas) {
    return (
      <section className="ts-track" aria-label="Freight terminal journey">
        <div className="ts-stage" />
      </section>
    );
  }

  return (
    <Suspense
      fallback={
        <section className="ts-track" aria-label="Freight terminal journey">
          <div className="ts-stage" />
        </section>
      }
    >
      <ContainerWorldCanvas lang={lang} />
    </Suspense>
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
  // Section 3 (3D Global Corridors Globe) temporarily hidden — kept for easy restore.
  const showWorldSection = false;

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
          loading="eager"
          decoding="async"
          fetchPriority="high"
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

      {/* 2. Architectural Overlapping Company Intro Section */}
      <motion.section
        className="intro-section"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{ duration: 1.35, ease: EASE_OUT_EXPO }}
      >
        <div className="container intro-compose">
          {/* Overlapping Crisp Manifesto Plaque */}
          <motion.div
            className="intro-plaque"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.35, delay: 0.2, ease: EASE_OUT_EXPO }}
          >
            <h2 className="intro-heading">
              {lang === 'ar' ? 'من نحن' : 'Who We Are'}
            </h2>
            <p className="intro-body">{copy.introBody}</p>
            <Button to="/about" variant="secondary" size="md" className="intro-cta">
              {copy.introCta}
              <ArrowRight size={16} />
            </Button>
          </motion.div>

          {/* Offset Full-Height Harbor Photograph */}
          <motion.div
            className="intro-photo-wrap"
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.5, delay: 0.1, ease: EASE_OUT_EXPO }}
          >
            <img
              src="/images/international-container-cargo-ship-harborfreight-transportation-shipping-ai-generative.jpg"
              alt="International container ship docked at freight harbor"
              className="intro-photo"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
        </div>
      </motion.section>

      {/* 3. Minimal Interactive 3D Three.js Global Corridors Stage (hidden) */}
      {showWorldSection && (
        <section className="world-section" aria-label="Global reach from KSA">
          <div className="container world-3d-grid">
            <div className="world-3d-stage">
              <Suspense fallback={<div className="world-globe-fallback" />}>
                <GlobalCorridorGlobe activeRegionId="europe" lang={lang} />
              </Suspense>
            </div>
          </div>
        </section>
      )}

      {/* 4. Terminal at Sunrise Live 3D WebGL Journey (opacity-only so sticky stays intact) */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
      >
        <JourneyServicesSection lang={lang} readyToMount={heroAssembled} />
      </motion.div>

      {/* 5. Clients Logo Strip */}
      <motion.section
        className="clients-section"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <div className="container">
          <div className="clients-section__head">
            <h2 className="clients-section__heading">{copy.clientsHeading}</h2>
            <p className="clients-section__note">{copy.clientsNote}</p>
          </div>

          <div className="clients-grid">
            {CLIENT_SLOTS.map((slot, idx) => (
              <motion.div
                key={slot.id}
                className="client-slot"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.05,
                  ease: EASE_OUT_EXPO,
                }}
              >
                <MapPin size={16} className="client-slot__mark" aria-hidden="true" />
                <span>{slot.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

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
