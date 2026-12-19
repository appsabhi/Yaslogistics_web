import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './Footer.css';

const FOOTER_CONTENT = {
  en: {
    tagline:
      'Road services, sea freight, air freight, and customs clearance across the Kingdom of Saudi Arabia.',
    navTitle: 'Navigation',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About Us', to: '/about' },
      { label: 'Services', to: '/services' },
      { label: 'Downloads', to: '/downloads' },
      { label: 'Contact Us', to: '/contact' },
    ],
    contactTitle: 'Contact',
    country: 'Kingdom of Saudi Arabia',
    inquiry: 'Send an Inquiry',
    downloads: 'Company Profile & Forms',
    rights: 'YAS Logistics KSA. All rights reserved.',
    motto: 'The Kingdom, Connected.',
  },
  ar: {
    tagline:
      'خدمات النقل البري، الشحن البحري، الشحن الجوي، والتخليص الجمركي في جميع أنحاء المملكة العربية السعودية.',
    navTitle: 'التنقل',
    links: [
      { label: 'الرئيسية', to: '/' },
      { label: 'من نحن', to: '/about' },
      { label: 'الخدمات', to: '/services' },
      { label: 'التحميلات', to: '/downloads' },
      { label: 'تواصل معنا', to: '/contact' },
    ],
    contactTitle: 'التواصل',
    country: 'المملكة العربية السعودية',
    inquiry: 'أرسل استفساراً',
    downloads: 'الملف التعريفي والنماذج',
    rights: 'ياس للخدمات اللوجستية السعودية. جميع الحقوق محفوظة.',
    motto: 'المملكة، متصلة.',
  },
};

export default function Footer() {
  const year = new Date().getFullYear();
  const { lang } = useLanguage();
  const copy = FOOTER_CONTENT[lang];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand" aria-label="YAS Logistics KSA Home">
              <img
                src="/images/yas-logistics-logo.png"
                alt="YAS Logistics KSA"
                className="footer__logo"
              />
            </Link>
            <p className="footer__tagline">{copy.tagline}</p>
          </div>

          <div>
            <h4 className="footer__heading">{copy.navTitle}</h4>
            <ul className="footer__list">
              {copy.links.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="footer__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">{copy.contactTitle}</h4>
            <ul className="footer__list">
              <li className="footer__meta">{copy.country}</li>
              <li>
                <Link to="/contact" className="footer__cta-link">
                  <span>{copy.inquiry}</span>
                  <ArrowRight size={14} />
                </Link>
              </li>
              <li>
                <Link to="/downloads" className="footer__link">
                  {copy.downloads}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            &copy; {year} {copy.rights}
          </span>
          <span className="footer__accent-line">{copy.motto}</span>
        </div>
      </div>
    </footer>
  );
}
