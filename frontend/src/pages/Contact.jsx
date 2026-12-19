import Button from '../components/Button';

export default function Contact() {
  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__inner animate-fade-up">
          <span className="page-shell__eyebrow">Contact Us</span>
          <h1 className="page-shell__title">Connect With YAS Logistics</h1>
          <p className="page-shell__description">
            This page shell will house the inquiry form connected to the backend API along with
            office details across the Kingdom of Saudi Arabia.
          </p>
          <div className="page-shell__actions">
            <Button to="/" variant="secondary" size="md">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
