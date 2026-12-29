import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();
  const { t } = useLanguage();

  const links = [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.about'), to: '/about' },
    { label: t('nav.services'), to: '/services' },
    { label: t('nav.downloads'), to: '/downloads' },
    { label: t('nav.contact'), to: '/contact' },
  ];

  const serviceLinks = [
    { label: t('services.items.road.label'), to: '/services#road-freight' },
    { label: t('services.items.sea.label'), to: '/services#sea-freight' },
    { label: t('services.items.air.label'), to: '/services#air-freight' },
    { label: t('services.items.customs.label'), to: '/services#customs-clearance' },
  ];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand" aria-label="YAS Logistics KSA Home">
              <img
                src="/images/yas-logistics-logo.webp"
                alt="YAS Logistics KSA"
                className="footer__logo"
                width="72"
                height="72"
                loading="lazy"
                decoding="async"
              />
            </Link>
          </div>

          <div>
            <h4 className="footer__heading">{t('footer.navTitle')}</h4>
            <ul className="footer__list">
              {links.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="footer__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">{t('footer.servicesTitle')}</h4>
            <ul className="footer__list">
              {serviceLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="footer__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">{t('footer.contactTitle')}</h4>
            <ul className="footer__list">
              <li>
                <a href="tel:+966552621144" className="footer__contact-link" dir="ltr">
                  <Phone size={15} aria-hidden="true" />
                  <span>+966 55 262 1144</span>
                </a>
              </li>
              <li>
                <a href="mailto:info@yaslogisticsksa.com" className="footer__contact-link" dir="ltr">
                  <Mail size={15} aria-hidden="true" />
                  <span>info@yaslogisticsksa.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            &copy; {year} {t('footer.rights')}
          </span>
          <div className="footer__socials" aria-label="Social media">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href="https://wa.me/966552621144"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label="WhatsApp"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
