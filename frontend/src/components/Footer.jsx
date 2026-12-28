import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
            <p className="footer__tagline">{t('footer.tagline')}</p>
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
            <h4 className="footer__heading">{t('footer.contactTitle')}</h4>
            <ul className="footer__list">
              <li className="footer__meta">{t('footer.country')}</li>
              <li>
                <Link to="/contact" className="footer__cta-link">
                  <span>{t('footer.inquiry')}</span>
                  <ArrowRight size={14} />
                </Link>
              </li>
              <li>
                <Link to="/downloads" className="footer__link">
                  {t('footer.downloads')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            &copy; {year} {t('footer.rights')}
          </span>
          <span className="footer__accent-line">{t('footer.motto')}</span>
        </div>
      </div>
    </footer>
  );
}
