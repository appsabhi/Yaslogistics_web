import Button from '../components/Button';

export default function About() {
  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__inner animate-fade-up">
          <span className="page-shell__eyebrow">About Us</span>
          <h1 className="page-shell__title">About YAS Logistics KSA</h1>
          <p className="page-shell__description">
            This page shell is ready for company overview, mission, vision, and regional logistics
            leadership content.
          </p>
          <div className="page-shell__actions">
            <Button to="/contact" variant="primary" size="md">
              Contact Our Team
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
