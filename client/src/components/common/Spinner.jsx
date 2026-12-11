export default function Spinner({ fullPage = false }) {
  return (
    <div className={fullPage ? 'spinner-page' : 'spinner-wrap'}>
      <div className="spinner" aria-label="Loading" />
    </div>
  );
}
