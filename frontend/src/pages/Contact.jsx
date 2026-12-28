import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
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
  landlineDisplay: '0126876309',
  landlineHref: 'tel:0126876309',
  email: 'info@yaslogisticsksa.com',
  emailHref: 'mailto:info@yaslogisticsksa.com',
};

const MAP_DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=21.508503,39.203751';
const MAP_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3712.5!2d39.203751!3d21.508503!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjHCsDMwJzMwLjYiTiAzOcKwMTInMTMuNSJF!5e0!3m2!1sen!2ssa!4v1700000000000!5m2!1sen!2ssa';

const COPY = {
  en: {
    heroAria: 'Contact YAS Logistics',
    truckAria:
      'A green and navy truck pulling a YAS Logistics shipping container, travelling from right to left',
    heroLine1: "LET'S START",
    heroLine2Prefix: 'A',
    heroLine2Accent: 'CONVERSATION.',
    heroDescription:
      "Have a shipment requirement or a question? Tell us what you need. Let's discuss how we can help.",
    heroCta: 'SEND AN INQUIRY',

    phoneLabel: 'Phone',
    landlineTag: 'Landline',
    emailLabel: 'Email',
    regionLabel: 'Operating Region',
    regionValue: 'Kingdom of Saudi Arabia',

    formSectionKicker: 'CONTACT US',
    headingLine1: "WE'RE ALWAYS",
    headingLine2: 'OPEN TO HEAR',
    headingLine3: 'FROM YOU.',
    containerAlt: 'Open shipping container packed with cargo boxes',

    formTitle: 'SEND A SHIPMENT INQUIRY',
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
      message: 'Please share a brief description of your inquiry or shipment (at least 10 characters).',
      submitFailed:
        'Unable to send your inquiry right now. Please try again or email info@yaslogisticsksa.com directly.',
    },

    successTitle: 'Inquiry Sent Successfully',
    successDesc:
      'Thank you for reaching out to YAS Logistics KSA. Your inquiry has been delivered to our operations team, and we will respond to your email shortly.',
    successReset: 'Send Another Inquiry',

    locLabel: 'OUR LOCATION',
    locHeadingLead: 'FIND US IN',
    locHeadingAccent: 'SAUDI.',
    locOffice: 'YAS Logistics KSA',
    locAddress: 'G653+CGC Al Fayha, Jeddah, Saudi Arabia',
    locDirections: 'GET DIRECTIONS',
    locAria: 'Google Map showing YAS Logistics KSA office in Al Fayha, Jeddah',
  },
  ar: {
    heroAria: 'تواصل مع ياس للخدمات اللوجستية',
    truckAria: 'شاحنة خضراء وزرقاء داكنة تسحب حاوية شحن ياس للخدمات اللوجستية من اليمين إلى اليسار',
    heroLine1: 'لِنَبْدَأ',
    heroLine2Prefix: 'حِوَاراً',
    heroLine2Accent: 'مُثْمِراً.',
    heroDescription:
      'هل لديك متطلب شحن أو استفسار؟ أخبرنا بما تحتاجه، ودعنا نناقش كيف يمكننا مساعدتك.',
    heroCta: 'أرسل استفساراً',

    phoneLabel: 'الهاتف',
    landlineTag: 'الهاتف الأرضي',
    emailLabel: 'البريد الإلكتروني',
    regionLabel: 'نطاق التشغيل',
    regionValue: 'المملكة العربية السعودية',

    formSectionKicker: 'تواصل معنا',
    headingLine1: 'نَحْنُ دَائِماً',
    headingLine2: 'مُنْفَتِحُونَ',
    headingLine3: 'لِلسَّمَاعِ مِنْكُمْ.',
    containerAlt: 'حاوية شحن مفتوحة الأبواب معبأة بصناديق البضائع',

    formTitle: 'أرسل استفسار شحن',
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
      message: 'يرجى كتابة نبذة عن الشحنة أو الاستفسار (10 أحرف على الأقل).',
      submitFailed:
        'تعذر إرسال استفسارك حالياً. يرجى المحاولة مرة أخرى أو مراسلتنا مباشرة على info@yaslogisticsksa.com.',
    },

    successTitle: 'تم إرسال استفسارك بنجاح',
    successDesc:
      'شكراً لتواصلك مع ياس للخدمات اللوجستية السعودية. تم تسليم استفسارك إلى فريق العمليات لدينا وسنرد عليك عبر البريد الإلكتروني قريباً.',
    successReset: 'إرسال استفسار آخر',

    locLabel: 'موقعنا',
    locHeadingLead: 'تجدنا في',
    locHeadingAccent: 'السعودية.',
    locOffice: 'ياس للخدمات اللوجستية السعودية',
    locAddress: 'G653+CGC الفيحاء، جدة، المملكة العربية السعودية',
    locDirections: 'احصل على الاتجاهات',
    locAria: 'خريطة جوجل لموقع مكتب ياس للخدمات اللوجستية في الفيحاء، جدة',
  },
};

export default function Contact() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
    if (!formData.message.trim() || formData.message.trim().length < 10) {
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
        message: formData.message.trim(),
        website: formData.website,
      });

      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
        website: '',
      });
      setErrors({});
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err?.message || c.errors.submitFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrors({});
    setSubmitError('');
    setFormData({
      name: '',
      email: '',
      phone: '',
      message: '',
      website: '',
    });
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
      <ContactHeroReveal copy={c} />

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
                    <h3 className="ct-form-card__title">{c.formTitle}</h3>
                  </div>

                  <form className="ct-form" onSubmit={handleSubmit} noValidate>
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
                        {c.messageLabel} <span className="ct-field__req">*</span>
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

      {/* 4. Office Location Section */}
      <section className="ct-loc" aria-label={c.locAria}>
        <div className="container ct-loc__inner">
          <div className="ct-loc__header">
            <div className="ct-loc__details">
              <span className="ct-loc__label">{c.locLabel}</span>
              <h2 className="ct-loc__heading">
                {c.locHeadingLead}{' '}
                <span className="ct-loc__heading-accent">{c.locHeadingAccent}</span>
              </h2>
            </div>
          </div>

          <div className="ct-loc__map-wrap">
            <iframe
              title={c.locAria}
              src={MAP_EMBED_URL}
              className="ct-loc__iframe"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  );
}
