import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileText, FolderOpen } from 'lucide-react';
import DownloadsHeroReveal from '../components/DownloadsHeroReveal';
import { useLanguage } from '../context/LanguageContext';
import './Downloads.css';

/**
 * Organised Document Registry
 * Add verified PDF / document entries here as they become available:
 * {
 *   id: 'unique-id',
 *   category: 'company-profile' | 'service-brochures' | 'certificates' | 'forms' | 'vendor-registration' | 'shipment-forms',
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
  {
    id: 'vendor-registration',
    en: 'Vendor Registration Documents',
    ar: 'مستندات تسجيل الموردين',
  },
  { id: 'shipment-forms', en: 'Shipment Forms', ar: 'نماذج الشحن' },
];

const COPY = {
  en: {
    heroAria: 'YAS Logistics Resource Centre',
    heroLine1: 'EXPLORE YAS',
    heroLine2: 'KNOW US BETTER',
    heroDesc:
      'Company profiles, service guides and essential documents — all in one place.',
    docFoot: 'Kingdom of Saudi Arabia',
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
    heroLine1: 'استكشف ياس.',
    heroLine2: 'تعرّف علينا أكثر',
    heroDesc:
      'الملفات التعريفية للشركة وأدلة الخدمات والمستندات الأساسية — كل ذلك في مكان واحد.',
    docFoot: 'المملكة العربية السعودية',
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

  const [activeCategory, setActiveCategory] = useState('all');

  const filteredDocuments = useMemo(() => {
    if (activeCategory === 'all') return DOCUMENTS;
    return DOCUMENTS.filter((doc) => doc.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="dl-page">
      {/* 1. Scroll-Controlled Document Reveal Hero */}
      <DownloadsHeroReveal copy={c} ar={ar} />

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
