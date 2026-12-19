// compact: show numbers only (put the step name in text next to it); labels stay for screen readers
export default function Stepper({ steps, current, compact = false }) {
  return (
    <ol className="m-0 grid list-none gap-2 p-0" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((label, i) => {
        const active = i === current, done = i < current;
        return (
          <li key={label} aria-current={active ? "step" : undefined}
            className={`flex items-center ${compact ? "justify-center" : ""} gap-2 rounded-lg border border-solid px-3 py-2 text-xs font-medium ${
              active ? "border-brand-200 bg-brand-100 text-brand-700" : done ? "border-line bg-white text-brand-700" : "border-line bg-white text-ink-muted"}`}>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${active || done ? "bg-brand-600 text-white" : "bg-brand-50 text-ink-muted"}`}>{i + 1}</span>
            <span className={`truncate ${compact ? "sr-only" : ""}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}