export default function SectionLoader() {
  return (
    <div className="section-loader" aria-live="polite">
      <span className="loader-spinner" />
      <span className="sr-only">Chargement...</span>
    </div>
  );
}
