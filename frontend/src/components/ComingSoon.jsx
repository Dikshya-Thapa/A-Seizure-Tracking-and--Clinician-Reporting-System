export default function ComingSoon({ title }) {
  return (
    <div className="ui-card mx-auto mt-10 max-w-lg text-center">
      <h1 className="m-0 text-lg font-semibold">{title}</h1>
      <p className="mb-0 mt-2 text-sm text-ink-muted">This module is being built.</p>
    </div>
  );
}