import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Globe, Mail, Menu, Phone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './Navbar.css';

const NAV_LABELS = {
  en: [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about' },
    { label: 'Services', to: '/services' },
    { label: 'Downloads', to: '/downloads' },
    { label: 'Contact Us', to: '/contact' },
  ],
  ar: [
    { label: 'الرئيسية', to: '/' },
    { label: 'من نحن', to: '/about' },
    { label: 'الخدمات', to: '/services' },
    { label: 'التحميلات', to: '/downloads' },
    { label: 'تواصل معنا', to: '/contact' },
  ],
};

// Existing Arabic/English switcher in header and mobile drawer.
const SHOW_LANG_SWITCH = true;

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { lang, toggleLang } = useLanguage();

  const navItems = NAV_LABELS[lang];
  const ctaLabel = lang === 'ar' ? 'اطلب عرض سعر' : 'Get a Quote';
  const langSwitchLabel = lang === 'ar' ? 'English' : 'العربية';

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const usesFramedHero =
    pathname === '/' ||
    pathname === '/about' ||
    pathname === '/services' ||
    pathname === '/downloads' ||
    pathname === '/contact';

  return (
    <header
      className={`navbar-wrap ${!usesFramedHero ? 'navbar-wrap--solid' : ''} ${
        isMenuOpen ? 'navbar-wrap--menu-open' : ''
      }`}
    >
      <div className="container">
        <div className="navbar-deck">
          {/* Left: Navigation Track (No Dot) */}
          <nav className="navbar-track" aria-label="Primary navigation">
            <ul className="navbar-links">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `navbar-link ${isActive ? 'navbar-link--active' : ''}`
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Center: Sculpted White Logo Notch */}
          <Link to="/" className="navbar-wing" aria-label="YAS Logistics KSA Home">
            <img
              src="/images/yas-logistics-logo.webp"
              alt="YAS Logistics KSA"
              className="navbar-logo"
              width="64"
              height="64"
              decoding="async"
              fetchPriority="high"
            />
          </Link>

          {/* Right: Stacked Contact (Phone + Email) + Language Switcher + CTA + Mobile Toggle */}
          <div className="navbar-right">
            <div className="navbar-contact">
              <a href="tel:+966552621144" className="navbar-contact__row" dir="ltr">
                <Phone size={12} className="navbar-contact__icon" />
                <span >+966 55 262 1144</span>
              </a>
              <a href="mailto:info@yaslogisticsksa.com" className="navbar-contact__row" dir="ltr">
                <Mail size={12} className="navbar-contact__icon" />
                <span>info@yaslogisticsksa.com</span>
              </a>
            </div>

            {SHOW_LANG_SWITCH && (
              <button
                type="button"
                className="navbar-lang"
                onClick={toggleLang}
                aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
              >
                <Globe size={14} />
                <span>{langSwitchLabel}</span>
              </button>
            )}

            <Link to="/contact" className="navbar-cta">
              <span>{ctaLabel}</span>
              <ArrowUpRight size={16} className="navbar-cta__arrow" />
            </Link>

            <button
              type="button"
              className="navbar-toggle"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Full-Screen Curtain Drawer */}
      <div
        id="mobile-navigation"
        className={`navbar-drawer ${isMenuOpen ? 'navbar-drawer--open' : ''}`}
        aria-hidden={!isMenuOpen}
      >
        <div className="navbar-drawer__inner">
          <ul className="navbar-drawer__links">
            {navItems.map((item, idx) => (
              <li
                key={item.to}
                style={{ '--stagger': `${idx * 55}ms` }}
                className="navbar-drawer__item"
              >
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `navbar-drawer__link ${isActive ? 'navbar-drawer__link--active' : ''}`
                  }
                    onClick={() => setIsMenuOpen(false)}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={22} />
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="navbar-drawer__footer">
            {SHOW_LANG_SWITCH && (
              <button type="button" className="navbar-drawer__lang" onClick={toggleLang}>
                <Globe size={16} />
                <span>{langSwitchLabel}</span>
              </button>
            )}

            <Link
              to="/contact"
              className="navbar-drawer__cta"
              onClick={() => setIsMenuOpen(false)}
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight size={18} />
            </Link>
            <p className="navbar-drawer__meta">
              {lang === 'ar'
                ? 'ياس للخدمات اللوجستية · المملكة العربية السعودية'
                : 'YAS Logistics · Kingdom of Saudi Arabia'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
