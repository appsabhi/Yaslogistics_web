import Button from '../components/Button';

export default function Services() {
  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__inner animate-fade-up">
          <span className="page-shell__eyebrow">Services</span>
          <h1 className="page-shell__title">Logistics & Supply Chain Services</h1>
          <p className="page-shell__description">
            This page shell is ready for freight, warehousing, customs clearance, and distribution
            service details.
          </p>
          <div className="page-shell__actions">
            <Button to="/downloads" variant="secondary" size="md">
              View Downloads
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
