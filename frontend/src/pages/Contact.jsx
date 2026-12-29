import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Send,
} from 'lucide-react';
import ContactHeroReveal from '../components/ContactHeroReveal';
import { submitContactForm } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import './Contact.css';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const VERIFIED_CONTACT = {
  phoneDisplay: '+966 55 262 1144',
  phoneHref: 'tel:+966552621144',
  landlineDisplay: '+966 126 737674',
  landlineHref: 'tel:+966126737674',
  email: 'info@yaslogisticsksa.com',
  emailHref: 'mailto:info@yaslogisticsksa.com',
};

/**
 * Configurable Office Location (temporary preview until final coordinates are supplied).
 * Update query, zoom, or directionsUrl in this single object to replace the map location later.
 */
const LOCATION_CONFIG = {
  query: 'G653+FFC, Al Fayha, Jeddah, Saudi Arabia',
  zoom: 16,
  directionsUrl: 'https://maps.app.goo.gl/uVnmRqJyY3sYJYxM7',
  get embedUrl() {
    return `https://maps.google.com/maps?q=${encodeURIComponent(this.query)}&t=m&z=${this.zoom}&ie=UTF8&iwloc=&output=embed`;
  },
};

const SERVICE_OPTIONS = ['road', 'sea', 'air', 'customs'];

const COPY = {
  en: {
    heroAria: 'Contact YAS Logistics',
    truckAria:
      'A green and navy truck pulling a YAS Logistics shipping container, travelling from right to left',
    heroLine1: "LET'S START",
    heroLine2Prefix: 'A',
    heroLine2Accent: 'CONVERSATION',
    heroDescription:
      "Have a shipment requirement or a question? Tell us what you need. Let's discuss how we can help.",
    heroCtaQuote: 'REQUEST A FREIGHT QUOTE',
    heroCtaGeneral: 'GENERAL INQUIRY',

    phoneLabel: 'Phone',
    landlineTag: 'Landline',
    emailLabel: 'Email',
    regionLabel: 'Operating Region',
    regionValue:
      'EMAAR SQUARE, AL FAYHA G653+FFC, AL HILAL 2 - SHOP-19, TOWER B, JEDDAH 22241, SAUDI ARABIA',

    formSectionKicker: 'CONTACT US',
    headingLine1: "LET'S TALK ",
    headingLine2: 'ABOUT YOUR',
    headingLine3: 'SHIPMENT',
    containerAlt: 'Open shipping container packed with cargo boxes',

    formTitle: 'SEND A SHIPMENT INQUIRY',
    formTitleQuote: 'REQUEST A FREIGHT QUOTE',
    inquiryModeLabel: 'Inquiry Type',
    modeQuote: 'Freight Quote',
    modeGeneral: 'General Inquiry',
    serviceLabel: 'Service Needed',
    services: {
      road: 'Road Freight',
      sea: 'Sea Freight',
      air: 'Air Freight',
      customs: 'Customs Clearance',
    },
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g. Tariq Al-Mansour',
    emailFieldLabel: 'Email Address',
    emailPlaceholder: 'name@company.com',
    phoneFieldLabel: 'Phone Number',
    optionalTag: '(Optional)',
    phonePlaceholder: '+966 5X XXX XXXX',
    messageLabel: 'Message',
    messagePlaceholder:
      'Origin, destination, cargo type, estimated weight/volume, or timeline...',
    submitBtn: 'SEND MESSAGE',
    submittingBtn: 'SENDING...',

    errors: {
      name: 'Please enter your full name.',
      emailRequired: 'Please enter your email address.',
      emailInvalid: 'Please enter a valid email address.',
      serviceRequired: 'Please select a freight service.',
      message: 'Message must be 5000 characters or fewer.',
      submitFailed:
        'Unable to send your inquiry right now. Please try again or email info@yaslogisticsksa.com directly.',
    },

    successTitle: 'Inquiry Sent Successfully',
    successDesc:
      'Thank you for reaching out to YAS Logistics KSA. Your inquiry has been delivered to our operations team, and we will respond to your email shortly.',
    successReset: 'Send Another Inquiry',

    hoursTitle: 'BUSINESS HOURS',
    hoursMain: '9 AM – 7 PM',
    hoursClosedDay: 'FRIDAY',
    hoursClosedStatus: 'CLOSED',
    locDirections: 'GET DIRECTIONS',
    locMapFallback: 'Interactive map preview unavailable. Open our office location directly in Google Maps.',
    locAria: 'Google Map preview showing YAS Logistics office area',
  },
  ar: {
    heroAria: 'تواصل مع ياس للخدمات اللوجستية',
    truckAria: 'شاحنة خضراء وزرقاء داكنة تسحب حاوية شحن ياس للخدمات اللوجستية من اليمين إلى اليسار',
    heroLine1: 'لِنَبْدَأ',
    heroLine2Prefix: 'حِوَاراً',
    heroLine2Accent: 'مُثْمِراً.',
    heroDescription:
      'هل لديك متطلب شحن أو استفسار؟ أخبرنا بما تحتاجه، ودعنا نناقش كيف يمكننا مساعدتك.',
    heroCtaQuote: 'اطلب عرض سعر شحن',
    heroCtaGeneral: 'استفسار عام',

    phoneLabel: 'الهاتف',
    landlineTag: 'الهاتف الأرضي',
    emailLabel: 'البريد الإلكتروني',
    regionLabel: 'نطاق التشغيل',
    regionValue:
      'إعمار سكوير، الفيحاء G653+FFC، الهلال 2 - محل 19، برج B، جدة 22241، المملكة العربية السعودية',

    formSectionKicker: 'تواصل معنا',
    headingLine1: 'نَحْنُ دَائِماً',
    headingLine2: 'مُنْفَتِحُونَ',
    headingLine3: 'لِلسَّمَاعِ مِنْكُمْ.',
    containerAlt: 'حاوية شحن مفتوحة الأبواب معبأة بصناديق البضائع',

    formTitle: 'أرسل استفسار شحن',
    formTitleQuote: 'اطلب عرض سعر شحن',
    inquiryModeLabel: 'نوع الطلب',
    modeQuote: 'طلب عرض سعر',
    modeGeneral: 'استفسار عام',
    serviceLabel: 'الخدمة المطلوبة',
    services: {
      road: 'الشحن البري',
      sea: 'الشحن البحري',
      air: 'الشحن الجوي',
      customs: 'التخليص الجمركي',
    },
    nameLabel: 'الاسم الكامل',
    namePlaceholder: 'مثال: طارق المنصور',
    emailFieldLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'name@company.com',
    phoneFieldLabel: 'رقم الهاتف',
    optionalTag: '(اختياري)',
    phonePlaceholder: '+966 5X XXX XXXX',
    messageLabel: 'الرسالة',
    messagePlaceholder: 'نقطة الانطلاق، الوجهة، نوع البضاعة، الوزن أو الحجم التقديري...',
    submitBtn: 'إرسال الرسالة',
    submittingBtn: 'جاري الإرسال...',

    errors: {
      name: 'يرجى إدخال الاسم الكامل.',
      emailRequired: 'يرجى إدخال البريد الإلكتروني.',
      emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
      serviceRequired: 'يرجى اختيار خدمة الشحن.',
      message: 'يجب ألا تتجاوز الرسالة 5000 حرف.',
      submitFailed:
        'تعذر إرسال استفسارك حالياً. يرجى المحاولة مرة أخرى أو مراسلتنا مباشرة على info@yaslogisticsksa.com.',
    },

    successTitle: 'تم إرسال استفسارك بنجاح',
    successDesc:
      'شكراً لتواصلك مع ياس للخدمات اللوجستية السعودية. تم تسليم استفسارك إلى فريق العمليات لدينا وسنرد عليك عبر البريد الإلكتروني قريباً.',
    successReset: 'إرسال استفسار آخر',

    hoursTitle: 'ساعات العمل',
    hoursMain: '9 AM – 7 PM',
    hoursClosedDay: 'الجمعة',
    hoursClosedStatus: 'مغلق',
    locDirections: 'احصل على الاتجاهات',
    locMapFallback: 'تعذر تحميل معاينة الخريطة التفاعلية. افتح موقع مكتبنا مباشرة على خرائط جوجل.',
    locAria: 'معاينة خريطة جوجل لموقع مكتب ياس للخدمات اللوجستية',
  },
};

export default function Contact() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const reduceMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramService = searchParams.get('service');
  const paramMode = searchParams.get('mode');
  const initialService = SERVICE_OPTIONS.includes(paramService) ? paramService : '';
  const initialMode =
    paramMode === 'quote' || Boolean(initialService) ? 'quote' : 'general';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    inquiryType: initialMode,
    service: initialService,
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  useEffect(() => {
    const nextSvc = SERVICE_OPTIONS.includes(paramService) ? paramService : '';
    const nextMode = paramMode === 'quote' || Boolean(nextSvc) ? 'quote' : 'general';
    if (nextSvc || paramMode) {
      setFormData((prev) => ({
        ...prev,
        inquiryType: nextMode,
        service: nextSvc || prev.service,
      }));
      setSubmitted(false);
    }
  }, [paramService, paramMode]);

  const handleModeChange = (mode) => {
    const nextService =
      mode === 'quote' ? formData.service || 'road' : '';
    setFormData((prev) => ({
      ...prev,
      inquiryType: mode,
      service: nextService,
    }));
    const nextParams = new URLSearchParams(searchParams);
    if (mode === 'quote') {
      nextParams.set('mode', 'quote');
      if (nextService) nextParams.set('service', nextService);
    } else {
      nextParams.delete('mode');
      nextParams.delete('service');
    }
    setSearchParams(nextParams, { replace: true });
    if (errors.service) {
      setErrors((prev) => ({ ...prev, service: undefined }));
    }
  };

  const handleServiceSelect = (serviceId) => {
    setFormData((prev) => ({
      ...prev,
      inquiryType: 'quote',
      service: serviceId,
    }));
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('mode', 'quote');
    nextParams.set('service', serviceId);
    setSearchParams(nextParams, { replace: true });
    if (errors.service) {
      setErrors((prev) => ({ ...prev, service: undefined }));
    }
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = c.errors.name;
    }
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      nextErrors.email = c.errors.emailRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = c.errors.emailInvalid;
    }
    if (formData.inquiryType === 'quote' && !SERVICE_OPTIONS.includes(formData.service)) {
      nextErrors.service = c.errors.serviceRequired;
    }
    if (formData.message.trim().length > 5000) {
      nextErrors.message = c.errors.message;
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await submitContactForm({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        inquiryType: formData.inquiryType,
        service: formData.inquiryType === 'quote' ? formData.service : '',
        message: formData.message.trim(),
        website: formData.website,
      });

      setFormData((prev) => ({
        name: '',
        email: '',
        phone: '',
        inquiryType: prev.inquiryType,
        service: prev.service,
        message: '',
        website: '',
      }));
      setErrors({});
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err?.message || c.errors.submitFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHeroModeSelect = (mode) => {
    handleModeChange(mode);
    const formEl = document.getElementById('contact-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrors({});
    setSubmitError('');
    setFormData((prev) => ({
      name: '',
      email: '',
      phone: '',
      inquiryType: prev.inquiryType,
      service: prev.service,
      message: '',
      website: '',
    }));
  };

  const enterMotion = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.6, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <div className="ct-page">
      {/* 1. Framed 3D Truck Reveal + Shipyard Hero */}
      <ContactHeroReveal copy={c} onSelectMode={handleHeroModeSelect} />

      {/* 2. Contact Information — Three Clean Blocks (No Copy Buttons) */}
      <section className="ct-info-strip" aria-label={c.formSectionKicker}>
        <div className="container">
          <div className="ct-info-grid">
            {/* Phone (Mobile & Landline) */}
            <motion.div className="ct-info-block" {...enterMotion(0)}>
              <div className="ct-info-block__top">
                <span className="ct-info-block__icon ct-info-block__icon--green" aria-hidden="true">
                  <Phone size={20} strokeWidth={1.75} />
                </span>
              </div>
              <span className="ct-info-block__label">{c.phoneLabel}</span>
              <div className="ct-info-block__phones">
                <a
                  href={VERIFIED_CONTACT.phoneHref}
                  className="ct-info-block__value ct-info-block__value--link"
                  dir="ltr"
                >
                  {VERIFIED_CONTACT.phoneDisplay}
                </a>
                <a
                  href={VERIFIED_CONTACT.landlineHref}
                  className="ct-info-block__value ct-info-block__value--link ct-info-block__landline"
                  dir="ltr"
                >
                  <span>{VERIFIED_CONTACT.landlineDisplay}</span>
                  <span className="ct-info-block__subtag">{c.landlineTag}</span>
                </a>
              </div>
            </motion.div>

            {/* Email */}
            <motion.a
              href={VERIFIED_CONTACT.emailHref}
              className="ct-info-block ct-info-block--link"
              {...enterMotion(0.06)}
            >
              <div className="ct-info-block__top">
                <span className="ct-info-block__icon ct-info-block__icon--teal" aria-hidden="true">
                  <Mail size={20} strokeWidth={1.75} />
                </span>
              </div>
              <span className="ct-info-block__label">{c.emailLabel}</span>
              <span className="ct-info-block__value" dir="ltr">
                {VERIFIED_CONTACT.email}
              </span>
            </motion.a>

            {/* Operating Region */}
            <motion.div className="ct-info-block" {...enterMotion(0.12)}>
              <div className="ct-info-block__top">
                <span className="ct-info-block__icon" aria-hidden="true">
                  <MapPin size={20} strokeWidth={1.75} />
                </span>
              </div>
              <span className="ct-info-block__label">{c.regionLabel}</span>
              <span className="ct-info-block__value">{c.regionValue}</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Two-Column Contact Message + Open Container & Inquiry Form */}
      <section className="ct-form-section" id="contact-form">
        <div className="container ct-form-layout">
          {/* Left Column: Minimal Headline + Transparent Open Container */}
          <motion.div className="ct-form-intro" {...enterMotion(0)}>
            <span className="ct-form-intro__kicker">{c.formSectionKicker}</span>
            <h2 className="ct-form-intro__heading">
              <span>{c.headingLine1}</span>
              <span>{c.headingLine2}</span>
              <span className="ct-form-intro__heading-accent">{c.headingLine3}</span>
            </h2>
            <div className="ct-container-visual">
              <img
                src="/images/open-shipping-container.webp"
                srcSet="/images/open-shipping-container-sm.webp 640w, /images/open-shipping-container.webp 1200w"
                sizes="(max-width: 960px) 100vw, 50vw"
                alt={c.containerAlt}
                className="ct-container-visual__img"
                width="1200"
                height="675"
                loading="lazy"
                decoding="async"
              />
            </div>
          </motion.div>

          {/* Right Column: Clean White Form */}
          <motion.div className="ct-form-card" {...enterMotion(0.08)}>
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  className="ct-success"
                  role="status"
                  aria-live="polite"
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                >
                  <span className="ct-success__badge" aria-hidden="true">
                    <CheckCircle2 size={26} />
                  </span>
                  <h3 className="ct-success__title">{c.successTitle}</h3>
                  <p className="ct-success__desc">{c.successDesc}</p>
                  <div className="ct-success__actions">
                    <button
                      type="button"
                      className="ct-success__reset"
                      onClick={handleReset}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      <span>{c.successReset}</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="ct-form-card__head">
                    <h3 className="ct-form-card__title">
                      {formData.inquiryType === 'quote' ? c.formTitleQuote : c.formTitle}
                    </h3>
                  </div>

                  <form className="ct-form" onSubmit={handleSubmit} noValidate>
                    {/* Inquiry Mode Toggle */}
                    <div className="ct-field">
                      <span className="ct-field__label">{c.inquiryModeLabel}</span>
                      <div className="ct-mode-switch" role="group" aria-label={c.inquiryModeLabel}>
                        <button
                          type="button"
                          className={`ct-mode-btn${formData.inquiryType === 'quote' ? ' is-active' : ''}`}
                          onClick={() => handleModeChange('quote')}
                        >
                          {c.modeQuote}
                        </button>
                        <button
                          type="button"
                          className={`ct-mode-btn${formData.inquiryType === 'general' ? ' is-active' : ''}`}
                          onClick={() => handleModeChange('general')}
                        >
                          {c.modeGeneral}
                        </button>
                      </div>
                    </div>

                    {/* Service Selection (Freight Quote mode) */}
                    {formData.inquiryType === 'quote' && (
                      <div className="ct-services-group">
                        <span className="ct-field__label">
                          {c.serviceLabel} <span className="ct-field__req">*</span>
                        </span>
                        <div className="ct-service-pills" role="group" aria-label={c.serviceLabel}>
                          {SERVICE_OPTIONS.map((serviceId) => {
                            const active = formData.service === serviceId;
                            return (
                              <button
                                key={serviceId}
                                type="button"
                                className={`ct-pill${active ? ' ct-pill--active' : ''}`}
                                aria-pressed={active}
                                onClick={() => handleServiceSelect(serviceId)}
                              >
                                {c.services[serviceId]}
                              </button>
                            );
                          })}
                        </div>
                        {errors.service && (
                          <span className="ct-field__error" role="alert">
                            {errors.service}
                          </span>
                        )}
                      </div>
                    )}
                    {/* Honeypot field for automated spam bots */}
                    <div className="ct-honeypot" aria-hidden="true">
                      <label htmlFor="ct-website">Website</label>
                      <input
                        id="ct-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.website}
                        onChange={handleChange('website')}
                      />
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-name" className="ct-field__label">
                        {c.nameLabel} <span className="ct-field__req">*</span>
                      </label>
                      <input
                        id="ct-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        className="ct-input"
                        placeholder={c.namePlaceholder}
                        value={formData.name}
                        onChange={handleChange('name')}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'ct-name-err' : undefined}
                      />
                      {errors.name && (
                        <span id="ct-name-err" className="ct-field__error" role="alert">
                          {errors.name}
                        </span>
                      )}
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-email" className="ct-field__label">
                        {c.emailFieldLabel} <span className="ct-field__req">*</span>
                      </label>
                      <input
                        id="ct-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        dir="ltr"
                        className="ct-input"
                        placeholder={c.emailPlaceholder}
                        value={formData.email}
                        onChange={handleChange('email')}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'ct-email-err' : undefined}
                      />
                      {errors.email && (
                        <span id="ct-email-err" className="ct-field__error" role="alert">
                          {errors.email}
                        </span>
                      )}
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-phone" className="ct-field__label">
                        {c.phoneFieldLabel}{' '}
                        <span className="ct-field__opt">{c.optionalTag}</span>
                      </label>
                      <input
                        id="ct-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        dir="ltr"
                        className="ct-input"
                        placeholder={c.phonePlaceholder}
                        value={formData.phone}
                        onChange={handleChange('phone')}
                      />
                    </div>

                    <div className="ct-field">
                      <label htmlFor="ct-message" className="ct-field__label">
                        {c.messageLabel}{' '}
                        <span className="ct-field__opt">{c.optionalTag}</span>
                      </label>
                      <textarea
                        id="ct-message"
                        name="message"
                        className="ct-textarea"
                        placeholder={c.messagePlaceholder}
                        value={formData.message}
                        onChange={handleChange('message')}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'ct-message-err' : undefined}
                      />
                      {errors.message && (
                        <span id="ct-message-err" className="ct-field__error" role="alert">
                          {errors.message}
                        </span>
                      )}
                    </div>

                    {submitError && (
                      <div className="ct-form__error-banner" role="alert">
                        {submitError}
                      </div>
                    )}

                    <div className="ct-form__actions">
                      <button
                        type="submit"
                        className="ct-submit-btn"
                        disabled={isSubmitting}
                      >
                        <span>{isSubmitting ? c.submittingBtn : c.submitBtn}</span>
                        <Send size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 4. Simplified Two-Column Map & Business Hours Section */}
      <section className="ct-loc" aria-label={c.locAria}>
        <div className="container">
          <div className="ct-loc__grid">
            {/* Left Side: Compact Interactive Map Tile */}
            <div className="ct-loc__map-tile">
              <div className="ct-loc__map-wrap">
                {mapFailed ? (
                  <div className="ct-loc__map-fallback">
                    <MapPin size={26} aria-hidden="true" />
                    <p>{c.locMapFallback}</p>
                  </div>
                ) : (
                  <iframe
                    title={c.locAria}
                    src={LOCATION_CONFIG.embedUrl}
                    className="ct-loc__iframe"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    onError={() => setMapFailed(true)}
                  />
                )}
              </div>

              <div className="ct-loc__map-footer">
                <a
                  href={LOCATION_CONFIG.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ct-loc__btn"
                >
                  <span>{c.locDirections}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right Side: Refined Business Hours Panel */}
            <div className="ct-hours">
              <div className="ct-hours__head">
                <h2 className="ct-hours__heading">
                  <Clock size={16} className="ct-hours__icon" aria-hidden="true" />
                  <span>{c.hoursTitle}</span>
                </h2>
                <span className="ct-hours__rule" aria-hidden="true" />
              </div>
              <p className="ct-hours__main" dir="ltr">
                {c.hoursMain}
              </p>
              <div className="ct-hours__closed-row">
                <span className="ct-hours__closed-day">{c.hoursClosedDay}</span>
                <span className="ct-hours__closed-status">{c.hoursClosedStatus}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
