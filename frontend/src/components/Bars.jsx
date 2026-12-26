export default function Bars({ rows, label }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="m-0 list-none space-y-2.5 p-0" aria-label={label}>
      {rows.map((r) => (
        <li key={r.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-3"><span>{r.label}</span><span className="text-ink-muted">{r.value}</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}