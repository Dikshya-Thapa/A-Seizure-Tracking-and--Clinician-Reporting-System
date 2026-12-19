import { useMemo, useState } from "react";
import PageHeader from "../components/PageHeader";
import { usePatientData, formatDuration } from "../hooks/usePatientData";
import { wilson } from "../utils/stats";

const MIN_SAMPLE = 10; // fewest seizures needed before trigger percentages are shown
const MIN_TRIGGER_COUNT = 2; // a trigger mentioned once is not a pattern
const DAY = 86400000;
const pct = (x) => `${Math.round(x * 100)}%`;

const PERIODS = [
  { value: "90", label: "Last 90 days" },
  { value: "180", label: "Last 6 months" },
  { value: "365", label: "Last 12 months" },
  { value: "all", label: "All time" },
];
const TIME_BUCKETS = [
  { label: "Night (12 am to 6 am)", from: 0, to: 6 },
  { label: "Morning (6 am to 12 pm)", from: 6, to: 12 },
  { label: "Afternoon (12 pm to 6 pm)", from: 12, to: 18 },
  { label: "Evening (6 pm to 12 am)", from: 18, to: 24 },
];

function Bars({ rows, label }) {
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

export default function Insights() {
  const { loading, error, patient, seizures } = usePatientData();
  const [period, setPeriod] = useState("365");

  const data = useMemo(() => {
    const now = Date.now();
    const cutoff = period === "all" ? 0 : now - Number(period) * DAY;
    const rows = seizures.filter((s) => s.date && new Date(s.date).getTime() >= cutoff);
    const total = rows.length;

    const first = rows.length ? Math.min(...rows.map((s) => new Date(s.date).getTime())) : now;
    const spanDays = period === "all" ? Math.max(30, (now - first) / DAY) : Number(period);
    const perMonth = total / (spanDays / 30.44);

    const durations = rows.map((s) => s.durationSeconds).filter((x) => x != null);
    const avgDuration = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null;
    const longest = durations.length ? Math.max(...durations) : null;

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      months.push({ y: d.getFullYear(), m: d.getMonth(), label: d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), value: 0 });
    }
    seizures.forEach((s) => {
      const d = new Date(s.date);
      const slot = months.find((x) => x.y === d.getFullYear() && x.m === d.getMonth());
      if (slot) slot.value += 1;
    });

    const byTime = TIME_BUCKETS.map((b) => ({ label: b.label, value: rows.filter((s) => { const h = new Date(s.date).getHours(); return h >= b.from && h < b.to; }).length }));

    const typeCount = {};
    rows.forEach((s) => { typeCount[s.type] = (typeCount[s.type] || 0) + 1; });
    const byType = Object.entries(typeCount).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

    const trigCount = {};
    rows.forEach((s) => new Set(s.triggers).forEach((t) => { trigCount[t] = (trigCount[t] || 0) + 1; }));
    const tested = Object.entries(trigCount).filter(([, c]) => c >= MIN_TRIGGER_COUNT);
    const triggers = tested
      .map(([name, count]) => ({ name, count, share: count / total, ci: wilson(count, total, tested.length) }))
      .sort((a, b) => b.count - a.count);

    return { total, perMonth, avgDuration, longest, months, byTime, byType, triggers, k: tested.length };
  }, [seizures, period]);

  const enough = data.total >= MIN_SAMPLE;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Patterns & Insights" subtitle={patient ? `Seizure patterns for ${patient.name}.` : "Seizure patterns from your records."}
        action={
          <div>
            <label className="sr-only" htmlFor="period">Period</label>
            <select id="period" className="input" value={period} onChange={(e) => setPeriod(e.target.value)}>
              {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
        } />

      {error && <p role="alert" className="ui-card border-danger-100 bg-danger-50 text-sm text-danger-600">{error}</p>}
      {loading && <p className="text-sm text-ink-muted">Loading...</p>}

      {!loading && !error && seizures.length === 0 && (
        <p className="ui-card text-center text-sm text-ink-muted">No seizures recorded yet. Patterns appear here once you start recording.</p>
      )}

      {seizures.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Seizures", data.total],
              ["Average per month", data.perMonth.toFixed(1)],
              ["Average duration", data.avgDuration == null ? "Not recorded" : formatDuration(data.avgDuration)],
              ["Longest seizure", data.longest == null ? "Not recorded" : formatDuration(data.longest)],
            ].map(([label, value]) => (
              <div key={label} className="ui-card p-4">
                <p className="m-0 text-xs text-ink-muted">{label}</p>
                <p className="mb-0 mt-1 text-xl font-semibold">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="ui-card">
              <h2 className="m-0 mb-3 text-base font-medium">Seizures per month</h2>
              <Bars rows={data.months} label="Seizures per month, last 6 months" />
            </section>
            <section className="ui-card">
              <h2 className="m-0 mb-3 text-base font-medium">Time of day</h2>
              <Bars rows={data.byTime} label="Seizures by time of day" />
            </section>
            <section className="ui-card md:col-span-2">
              <h2 className="m-0 mb-3 text-base font-medium">By seizure type</h2>
              {data.byType.length ? <Bars rows={data.byType} label="Seizures by type" /> : <p className="m-0 text-sm text-ink-muted">No seizures in this period.</p>}
            </section>
          </div>

          <section className="ui-card">
            <h2 className="m-0 text-base font-medium">Possible triggers</h2>
            <p className="mb-3 mt-1 text-sm text-ink-muted">How often each possible trigger was noted alongside a seizure.</p>
            {!enough ? (
              <p className="m-0 rounded-lg bg-brand-50 p-3 text-sm text-brand-700">
                Not enough data yet ({data.total} of {MIN_SAMPLE} seizures). Percentages from very few records can be misleading, so they are shown once there are at least {MIN_SAMPLE}.
              </p>
            ) : data.triggers.length === 0 ? (
              <p className="m-0 text-sm text-ink-muted">No trigger was noted more than once in this period.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-0 border-b border-solid border-line text-xs text-ink-muted">
                      <th className="py-2 pr-3 font-medium">Trigger</th>
                      <th className="py-2 pr-3 font-medium">Seizures</th>
                      <th className="py-2 pr-3 font-medium">Share of seizures</th>
                      <th className="py-2 font-medium">95% interval{data.k > 1 ? ` (adjusted for ${data.k} triggers)` : ""}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.triggers.map((t) => (
                      <tr key={t.name} className="border-0 border-b border-solid border-line">
                        <td className="py-2.5 pr-3 font-medium">{t.name}</td>
                        <td className="py-2.5 pr-3">{t.count} of {data.total}</td>
                        <td className="py-2.5 pr-3">{pct(t.share)}</td>
                        <td className="py-2.5 text-ink-muted">{pct(t.ci.low)} to {pct(t.ci.high)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mb-0 mt-3 text-xs text-ink-muted">
              This shows what was noted with seizures. It does not show that a trigger caused them, because days without a seizure are not compared. Wide intervals mean the estimate is uncertain. Share these patterns with your doctor.
            </p>
          </section>
        </>
      )}
    </div>
  );
}