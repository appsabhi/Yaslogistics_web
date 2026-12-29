import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import './GlobalConnectivity.css';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const GLOBAL_CORRIDORS = [
  {
    id: 'gcc',
    label: 'Regional GCC',
    summary:
      'Cross-border road transport and regional sea-air coordination connecting Saudi Arabia with Gulf markets.',
    top: '46.5%',
    left: '59.8%',
    arc: 'M 114 30.6 Q 117 27.5 119.6 31.0',
  },
  {
    id: 'europe',
    label: 'Europe',
    summary:
      'Coordinated ocean container sailings and priority air freight linking European commercial hubs with KSA.',
    top: '24.5%',
    left: '49.5%',
    arc: 'M 114 30.6 Q 108 18 99.0 16.3',
  },
  {
    id: 'asia',
    label: 'Asia-Pacific',
    summary:
      'Structured FCL/LCL maritime shipments and express air cargo bridging Asian manufacturing corridors to the Kingdom.',
    top: '38.5%',
    left: '77.0%',
    arc: 'M 114 30.6 Q 134 19 154.0 25.6',
  },
  {
    id: 'americas',
    label: 'North America',
    summary:
      'Transatlantic air and sea freight coordination supported by pre-arrival customs documentation.',
    top: '35.0%',
    left: '24.0%',
    arc: 'M 114 30.6 Q 82 5 48.0 23.3',
  },
  {
    id: 'africa',
    label: 'Africa & Red Sea',
    summary:
      'Maritime and air cargo connectivity across Red Sea and East/North African trade routes.',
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
    desc: 'Ensuring accurate import and export documentation for efficient customs clearance and reliable freight forwarding in Saudi Arabia.',
  },
];

const AR_CORRIDOR_LABELS = {
  gcc: 'الخليج',
  europe: 'أوروبا',
  asia: 'آسيا والمحيط الهادئ',
  americas: 'أمريكا الشمالية',
  africa: 'إفريقيا والبحر الأحمر',
};

const AR_NOTES = {
  '01': {
    title: 'امتداد عبر الحدود',
    desc: 'ربط المملكة بأصول ووجهات تجارية دولية عبر الممرات التجارية الرئيسية.',
  },
  '02': {
    title: 'روابط متعددة الوسائط',
    desc: 'تنسيق مسارات الشحن البري والبحري والجوي في حركة دولية واحدة منسقة.',
  },
  '03': {
    title: 'جاهزية التخليص',
    desc: 'ضمان دقة وثائق الاستيراد والتصدير؛ لتحقيق كفاءة التخليص الجمركي وموثوقية خدمات الشحن في المملكة العربية السعودية.',
  },
};

export default function GlobalConnectivity() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';

  return (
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
              {ar ? 'اتصال دولي.' : 'Connected internationally'}
              <span className="ab-world__accent">
                {ar ? ' منسق من المملكة.' : ' Coordinated from KSA'}
              </span>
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
              ? 'تربط شركة "ياس للخدمات اللوجستية"  في المملكة العربية السعودية الشركاتِ داخل المملكة بالأسواق العالمية، حيث توفر خدمات موثوقة في النقل البري، والشحن البحري، والشحن الجوي، والتخليص الجمركي، لضمان انسيابية حركة الشحنات عبر الحدود.'
              : 'YAS Logistics KSA connects businesses across Saudi Arabia with markets worldwide, offering reliable road transport, sea freight, air cargo and customs clearance to keep shipments moving smoothly across borders.'}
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
              src="/images/yas-dotted-world-map.webp"
              srcSet="/images/yas-dotted-world-map-sm.webp 800w, /images/yas-dotted-world-map.webp 1600w"
              sizes="(max-width: 780px) 95vw, 1200px"
              alt="Dotted green world map illustrating YAS Logistics international connectivity"
              className="ab-world__img"
              width="1600"
              height="533"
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
                  {ar ? AR_CORRIDOR_LABELS[c.id] : c.id === 'gcc' ? 'GCC' : c.label}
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
                {ar ? AR_NOTES[note.num].title : note.title}
              </h3>
              <p className="ab-world__note-desc">
                {ar ? AR_NOTES[note.num].desc : note.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
