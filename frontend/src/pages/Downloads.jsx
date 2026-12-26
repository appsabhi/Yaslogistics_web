import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Download, FileText, FolderOpen } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './Downloads.css';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

/**
 * Organised Document Registry
 * Add verified PDF / document entries here as they become available:
 * {
 *   id: 'unique-id',
 *   category: 'company-profile' | 'service-brochures' | 'certificates' | 'forms',
 *   title: 'English Title',
 *   titleAr: 'Arabic Title',
 *   description: 'Short English description.',
 *   descriptionAr: 'Short Arabic description.',
 *   fileType: 'PDF',
 *   fileSize: '1.2 MB',
 *   fileUrl: '/documents/example.pdf',
 *   thumbnail: '/images/example-cover.jpg', // optional
 * }
 */
const DOCUMENTS = [];

const CATEGORIES = [
  { id: 'all', en: 'All Documents', ar: 'جميع المستندات' },
  { id: 'company-profile', en: 'Company Profile', ar: 'الملف التعريفي' },
  { id: 'service-brochures', en: 'Service Brochures', ar: 'كتيبات الخدمات' },
  { id: 'certificates', en: 'Certificates', ar: 'الشهادات' },
  { id: 'forms', en: 'Forms', ar: 'النماذج' },
];

const COPY = {
  en: {
    heroAria: 'YAS Logistics Resource Centre',
    eyebrow: 'RESOURCE CENTRE',
    heroLine1: 'YOUR RESOURCES.',
    heroLine2: 'ALL IN ONE PLACE.',
    heroDesc:
      'Explore our company documents, service brochures and essential logistics resources.',
    sectionHeading: 'EXPLORE OUR DOCUMENTS',
    filterAria: 'Filter documents by category',
    downloadBtn: 'DOWNLOAD',
    emptyTitle: 'No Documents Available Yet',
    emptyDescAll:
      'Official company profiles, service brochures, certificates, and shipment forms are currently being prepared for download.',
    emptyDescCategory:
      'There are currently no downloadable files in this category. Please check back soon or request documents directly from our team.',
    emptyCta: 'Request Documents',
  },
  ar: {
    heroAria: 'مركز موارد ياس للخدمات اللوجستية',
    eyebrow: 'مركز الموارد',
    heroLine1: 'مواردك اللوجستية.',
    heroLine2: 'في مكان واحد.',
    heroDesc:
      'استكشف مستندات الشركة وكتيبات الخدمات والموارد اللوجستية الأساسية.',
    sectionHeading: 'تصفح مستنداتنا',
    filterAria: 'تصفية المستندات حسب الفئة',
    downloadBtn: 'تحميل',
    emptyTitle: 'لا توجد مستندات متاحة حالياً',
    emptyDescAll:
      'يتم حالياً تجهيز الملفات التعريفية وكتيبات الخدمات والشهادات ونماذج الشحن للتحميل.',
    emptyDescCategory:
      'لا توجد ملفات قابلة للتحميل في هذه الفئة حالياً. يرجى التحقق لاحقاً أو طلب المستندات مباشرة من فريقنا.',
    emptyCta: 'اطلب المستندات',
  },
};

export default function Downloads() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const c = COPY[lang] || COPY.en;
  const reduceMotion = useReducedMotion();

  const [activeCategory, setActiveCategory] = useState('all');

  const filteredDocuments = useMemo(() => {
    if (activeCategory === 'all') return DOCUMENTS;
    return DOCUMENTS.filter((doc) => doc.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="dl-page">
      {/* 1. Framed Downloads Hero Section */}
      <section className="dl-hero-frame" aria-label={c.heroAria}>
        <div className="dl-hero">
          <div className="dl-hero__backdrop" aria-hidden="true" />

          <div className="container">
            <motion.div
              className="dl-hero__content"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            >
              <span className="dl-hero__eyebrow">{c.eyebrow}</span>
              <h1 className="dl-hero__title">
                <span className="dl-hero__line">{c.heroLine1}</span>
                <span className="dl-hero__line dl-hero__title-accent">{c.heroLine2}</span>
              </h1>
              <p className="dl-hero__lead">{c.heroDesc}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Document Categories & Responsive Library */}
      <section className="dl-library" aria-labelledby="dl-section-heading">
        <div className="container">
          <div className="dl-library__head">
            <h2 id="dl-section-heading" className="dl-library__title">
              {c.sectionHeading}
            </h2>

            <div className="dl-filters" role="tablist" aria-label={c.filterAria}>
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`dl-filter-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {ar ? cat.ar : cat.en}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredDocuments.length > 0 ? (
            <div className="dl-grid" role="tabpanel">
              {filteredDocuments.map((doc) => {
                const title = ar && doc.titleAr ? doc.titleAr : doc.title;
                const desc = ar && doc.descriptionAr ? doc.descriptionAr : doc.description;
                return (
                  <article key={doc.id} className="dl-card">
                    <div className="dl-card__thumb">
                      {doc.thumbnail ? (
                        <img src={doc.thumbnail} alt={title} loading="lazy" decoding="async" />
                      ) : (
                        <div className="dl-card__thumb-placeholder" aria-hidden="true">
                          <FileText size={34} strokeWidth={1.5} />
                          <span className="dl-card__thumb-ext">{doc.fileType}</span>
                        </div>
                      )}
                    </div>

                    <div className="dl-card__body">
                      <span className="dl-card__meta" dir="ltr">
                        {doc.fileType}
                        {doc.fileSize ? ` · ${doc.fileSize}` : ''}
                      </span>
                      <h3 className="dl-card__title">{title}</h3>
                      <p className="dl-card__desc">{desc}</p>

                      <div className="dl-card__footer">
                        <a
                          href={doc.fileUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dl-download-btn"
                        >
                          <Download size={15} aria-hidden="true" />
                          <span>{c.downloadBtn}</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="dl-empty" role="tabpanel">
              <span className="dl-empty__icon" aria-hidden="true">
                <FolderOpen size={24} strokeWidth={1.75} />
              </span>
              <h3 className="dl-empty__title">{c.emptyTitle}</h3>
              <p className="dl-empty__desc">
                {activeCategory === 'all' ? c.emptyDescAll : c.emptyDescCategory}
              </p>
              <Link to="/contact" className="dl-empty__cta">
                <span>{c.emptyCta}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
