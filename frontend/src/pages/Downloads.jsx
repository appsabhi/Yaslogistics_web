import Button from '../components/Button';

export default function Downloads() {
  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-shell__inner animate-fade-up">
          <span className="page-shell__eyebrow">Downloads</span>
          <h1 className="page-shell__title">Resources & Documents</h1>
          <p className="page-shell__description">
            This page shell will connect to the Express and MySQL backend to serve company
            profiles, brochures, and forms.
          </p>
          <div className="page-shell__actions">
            <Button to="/contact" variant="primary" size="md">
              Request Documents
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
