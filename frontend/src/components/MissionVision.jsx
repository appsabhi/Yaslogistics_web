import { motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import './MissionVision.css';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

export default function MissionVision() {
  const reduce = useReducedMotion();
  const { lang } = useLanguage();
  const ar = lang === 'ar';

  const fadeUp = (delay = 0) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: EASE_OUT_EXPO },
        };

  const clipMission = reduce
    ? { initial: false }
    : {
        initial: { clipPath: 'inset(0 100% 0 0)' },
        animate: { clipPath: 'inset(0 0% 0 0)' },
        transition: { duration: 0.9, delay: 0.45, ease: EASE_OUT_EXPO },
      };

  const clipVision = reduce
    ? { initial: false }
    : {
        initial: { clipPath: 'inset(0 0 0 100%)' },
        animate: { clipPath: 'inset(0 0 0 0)' },
        transition: { duration: 0.9, delay: 1.9, ease: EASE_OUT_EXPO },
      };

  const lineH = reduce
    ? { initial: false }
    : {
        initial: { pathLength: 0 },
        animate: { pathLength: 1 },
        transition: { duration: 0.9, delay: 1.35, ease: EASE_OUT_EXPO },
      };

  const lineV = reduce
    ? { initial: false }
    : {
        initial: { pathLength: 0 },
        animate: { pathLength: 1 },
        transition: { duration: 0.9, delay: 1.35, ease: EASE_OUT_EXPO },
      };

  const bgFade = (delay) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.9, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <section id="mission-vision" className="mv" aria-labelledby="mv-title">
      <div className="container">
        <div className="mv__head">
          <motion.p className="mv__label" {...fadeUp(0)}>
            {ar ? '03 / اتجاهنا' : '03 / OUR DIRECTION'}
          </motion.p>
          <h2 id="mv-title" className="mv__title">
            <motion.span className="mv__title-line mv__title-line--navy" {...fadeUp(0.1)}>
              {ar ? 'ما يوجه' : 'WHAT GUIDES'}
            </motion.span>
            <motion.span className="mv__title-line mv__title-line--green" {...fadeUp(0.22)}>
              {ar ? 'رحلتنا.' : 'OUR JOURNEY'}
            </motion.span>
          </h2>
        </div>

        <div className="mv__body">
          {/* Mission panel */}
          <motion.div className="mv__panel mv__panel--mission" {...clipMission}>
            <motion.span
              className="mv__bgnum mv__bgnum--mission"
              aria-hidden="true"
              {...bgFade(0.45)}
            >
              01
            </motion.span>
            <div className="mv__panel-inner">
              <motion.span className="mv__panel-label" {...fadeUp(1.4)}>
                {ar ? 'مهمتنا' : 'OUR MISSION'}
              </motion.span>
              <motion.h3 className="mv__panel-heading" {...fadeUp(1.5)}>
                {ar ? 'مهمتنا' : 'OUR MISSION'}
              </motion.h3>
              <motion.p className="mv__panel-text" {...fadeUp(1.6)}>
                {ar
                  ? 'تتمثل مهمتنا في تسهيل عمليات الشحن العالمية للشركات، وذلك من خلال تقديم خدمات شحن موثوقة، ودعمٍ مدروس، وتنسيقٍ سلس في كل خطوة من الخطوات.'
                  : 'Our mission is to make global shipping easier for businesses by providing dependable freight services, thoughtful support and smooth coordination at every step.'}
              </motion.p>
            </div>
          </motion.div>

          {/* Vision panel */}
          <motion.div className="mv__panel mv__panel--vision" {...clipVision}>
            <motion.span
              className="mv__bgnum mv__bgnum--vision"
              aria-hidden="true"
              {...bgFade(1.9)}
            >
              02
            </motion.span>
            <div className="mv__panel-inner">
              <motion.span className="mv__panel-label" {...fadeUp(2.85)}>
                {ar ? 'رؤيتنا' : 'OUR VISION'}
              </motion.span>
              <motion.h3 className="mv__panel-heading" {...fadeUp(2.95)}>
                {ar ? 'رؤيتنا' : 'OUR VISION'}
              </motion.h3>
              <motion.p className="mv__panel-text" {...fadeUp(3.05)}>
                {ar
                  ? 'تتمثل رؤيتنا في أن نصبح شريكاً لوجستياً موثوقاً، نساعد من خلاله الشركات في المملكة العربية السعودية على الوصول إلى الفرص والأسواق حول العالم.'
                  : 'Our vision is to become a trusted logistics partner, helping businesses in Saudi Arabia connect with opportunities and markets around the world.'}
              </motion.p>
            </div>
          </motion.div>

          {/* Connecting line - horizontal (desktop) */}
          <svg
            className="mv__line mv__line--h"
            viewBox="0 0 1000 4"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.line
              x1="0"
              y1="2"
              x2="1000"
              y2="2"
              stroke="#27B52B"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              {...lineH}
            />
          </svg>

          {/* Connecting line - vertical (mobile) */}
          <svg
            className="mv__line mv__line--v"
            viewBox="0 0 4 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.line
              x1="2"
              y1="0"
              x2="2"
              y2="1000"
              stroke="#27B52B"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              {...lineV}
            />
          </svg>
        </div>
      </div>
    </section>
  );
}