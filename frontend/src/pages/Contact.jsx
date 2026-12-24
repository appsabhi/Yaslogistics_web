import Button from '../components/Button';
import { useLanguage } from '../context/LanguageContext';

export default function Contact() {
  const { t } = useLanguage();

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__inner animate-fade-up">
          <span className="page-shell__eyebrow">{t('contact.eyebrow')}</span>
          <h1 className="page-shell__title">{t('contact.title')}</h1>
          <p className="page-shell__description">{t('contact.description')}</p>
          <div className="page-shell__actions">
            <Button to="/" variant="secondary" size="md">
              {t('contact.cta')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
