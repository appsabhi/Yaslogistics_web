import Button from '../components/Button';
import { useLanguage } from '../context/LanguageContext';

export default function Downloads() {
  const { t } = useLanguage();

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__inner animate-fade-up">
          <span className="page-shell__eyebrow">{t('downloads.eyebrow')}</span>
          <h1 className="page-shell__title">{t('downloads.title')}</h1>
          <p className="page-shell__description">{t('downloads.description')}</p>
          <div className="page-shell__actions">
            <Button to="/contact" variant="primary" size="md">
              {t('downloads.cta')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
