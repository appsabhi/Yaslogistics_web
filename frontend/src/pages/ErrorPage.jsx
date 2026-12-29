import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Mail, RefreshCw } from 'lucide-react';
import { ErrorIllustration } from '../components/ErrorIllustrations';
import { useLanguage } from '../context/LanguageContext';
import './ErrorPage.css';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const ERROR_COPY = {
  en: {
    backHome: 'BACK TO HOME',
    contactTeam: 'CONTACT OUR TEAM',
    tryAgain: 'TRY AGAIN',
    '404': {
      code: 'ERROR 404 · NOT FOUND',
      stageTag: 'HTTP 404',
      titleLine1: 'ROUTE OFF',
      titleAccent: 'THE MANIFEST.',
      desc: 'The page you are looking for may have been moved, renamed, or is no longer available on this route.',
      secondary: 'contact',
    },
    '403': {
      code: 'ERROR 403 · ACCESS DENIED',
      stageTag: 'HTTP 403',
      titleLine1: 'RESTRICTED',
      titleAccent: 'CUSTOMS ZONE.',
      desc: 'You do not have permission to access this resource or directory. If you believe this is an error, please reach out to our team.',
      secondary: 'contact',
    },
    '500': {
      code: 'ERROR 500 · SERVER ERROR',
      stageTag: 'HTTP 500',
      titleLine1: 'DISPATCH',
      titleAccent: 'INTERRUPTED.',
      desc: 'Something unexpected happened while processing your request. Please try again or contact our operations desk.',
      secondary: 'retry',
    },
    '503': {
      code: 'STATUS 503 · MAINTENANCE',
      stageTag: 'HTTP 503',
      titleLine1: 'TERMINAL',
      titleAccent: 'MAINTENANCE.',
      desc: 'Our digital platform is temporarily undergoing scheduled maintenance to serve you better. Please check back shortly.',
      secondary: 'retry',
    },
    network: {
      code: 'NETWORK · CONNECTION LOST',
      stageTag: 'OFFLINE',
      titleLine1: 'SIGNAL LOST',
      titleAccent: 'IN TRANSIT.',
      desc: 'We could not reach the YAS Logistics server right now. Check your internet connection and try again.',
      secondary: 'retry',
    },
  },
  ar: {
    backHome: 'العودة للرئيسية',
    contactTeam: 'تواصل مع فريقنا',
    tryAgain: 'حاول مرة أخرى',
    '404': {
      code: 'خطأ 404 · الصفحة غير موجودة',
      stageTag: 'HTTP 404',
      titleLine1: 'المسار غير',
      titleAccent: 'موجود.',
      desc: 'الصفحة التي تبحث عنها قد تكون نُقلت أو تغير رابطها أو لم تعد متوفرة حالياً.',
      secondary: 'contact',
    },
    '403': {
      code: 'خطأ 403 · تم رفض الوصول',
      stageTag: 'HTTP 403',
      titleLine1: 'منطقة جمركية',
      titleAccent: 'مقيدة.',
      desc: 'ليس لديك صلاحية للوصول إلى هذا المورد. إذا كنت تعتقد أن هناك خطأ، يرجى التواصل مع فريقنا.',
      secondary: 'contact',
    },
    '500': {
      code: 'خطأ 500 · خطأ في الخادم',
      stageTag: 'HTTP 500',
      titleLine1: 'انقطاع مؤقت',
      titleAccent: 'في التشغيل.',
      desc: 'حدث خطأ غير متوقع أثناء معالجة طلبك. يرجى المحاولة مرة أخرى أو التواصل مع مكتب العمليات.',
      secondary: 'retry',
    },
    '503': {
      code: 'حالة 503 · صيانة مجدولة',
      stageTag: 'HTTP 503',
      titleLine1: 'صيانة',
      titleAccent: 'النظام.',
      desc: 'تخضع منصتنا الرقمية حالياً لصيانة مجدولة لتقديم خدمة أفضل. يرجى المحاولة مرة أخرى بعد قليل.',
      secondary: 'retry',
    },
    network: {
      code: 'الشبكة · تعذر الاتصال',
      stageTag: 'OFFLINE',
      titleLine1: 'انقطع الاتصال',
      titleAccent: 'بالخادم.',
      desc: 'تعذر الوصول إلى خادم ياس للخدمات اللوجستية في الوقت الحالي. يرجى التحقق من اتصال الإنترنت والمحاولة مجدداً.',
      secondary: 'retry',
    },
  },
};

export default function ErrorPage({ type = '404', onRetry, standalone = false }) {
  const { lang } = useLanguage();
  const dict = ERROR_COPY[lang] || ERROR_COPY.en;
  const item = dict[type] || dict['404'];
  const reduceMotion = useReducedMotion();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  return (
    <section
      className={`err-page ${standalone ? 'err-page--standalone' : ''}`}
      aria-labelledby="err-page-title"
    >
      <div className="container">
        {standalone && (
          <a href="/" className="err-standalone-brand">
            <img
              src="/images/yas-logistics-logo.webp"
              alt="YAS Logistics KSA"
              width="40"
              height="40"
              decoding="async"
            />
            <span>YAS LOGISTICS</span>
          </a>
        )}

        <div className="err-grid">
          <motion.div
            className="err-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          >
            <span className="err-code">
              <span className="err-code__dot" aria-hidden="true" />
              {item.code}
            </span>

            <h1 id="err-page-title" className="err-title">
              <span>{item.titleLine1}</span>
              <span className="err-title__accent">{item.titleAccent}</span>
            </h1>

            <p className="err-desc">{item.desc}</p>

            <div className="err-actions">
              {standalone ? (
                <a href="/" className="err-btn err-btn--primary">
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>{dict.backHome}</span>
                </a>
              ) : (
                <Link to="/" className="err-btn err-btn--primary">
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>{dict.backHome}</span>
                </Link>
              )}

              {item.secondary === 'retry' ? (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="err-btn err-btn--secondary"
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  <span>{dict.tryAgain}</span>
                </button>
              ) : standalone ? (
                <a href="/contact" className="err-btn err-btn--secondary">
                  <Mail size={15} aria-hidden="true" />
                  <span>{dict.contactTeam}</span>
                </a>
              ) : (
                <Link to="/contact" className="err-btn err-btn--secondary">
                  <Mail size={15} aria-hidden="true" />
                  <span>{dict.contactTeam}</span>
                </Link>
              )}
            </div>
          </motion.div>

          <motion.div
            className="err-stage"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE_OUT_EXPO }}
          >
            <span className="err-stage__badge">{item.stageTag}</span>
            <ErrorIllustration type={type} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
