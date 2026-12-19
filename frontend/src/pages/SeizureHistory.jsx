import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { usePatientData, formatDuration } from "../hooks/usePatientData";
import { SEIZURE_TYPE_LABELS } from "../context/PatientContext";

const TRIGGER_OPTIONS = ["Lack of sleep", "Missed medication", "Stress", "Illness or fever", "Alcohol", "Flashing lights", "Menstrual cycle", "Other"];

const month = (d) => new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const when = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export default function SeizureHistory() {
  const { loading, error, seizures } = usePatientData();
  const [range, setRange] = useState("all");
  const [type, setType] = useState("all");
  const [trigger, setTrigger] = useState("all");

  const sorted = useMemo(() => [...seizures].sort((a, b) => new Date(b.date) - new Date(a.date)), [seizures]);
  const types = Object.values(SEIZURE_TYPE_LABELS);
  const triggers = [...new Set([...TRIGGER_OPTIONS, ...seizures.flatMap((s) => s.triggers)])];

  const rows = useMemo(() => {
    const cutoff = range === "all" ? 0 : Date.now() - Number(range) * 86400000;
    return sorted.filter((r) => new Date(r.date).getTime() >= cutoff && (type === "all" || r.type === type) && (trigger === "all" || r.triggers.includes(trigger)));
  }, [sorted, range, type, trigger]);

  const groups = rows.reduce((acc, r) => { (acc[month(r.date)] ||= []).push(r); return acc; }, {});

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Seizure History" subtitle="Review past seizure logs and recovery notes."
        action={<Link to="/app/record" className="btn-primary px-3 py-2 text-xs"><Plus size={14} /> Record</Link>} />

      <div className="ui-card mb-4 grid gap-3 sm:grid-cols-3">
        <div><label className="label" htmlFor="range">Date range</label>
          <select id="range" className="input" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="all">All time</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></div>
        <div><label className="label" htmlFor="type">Seizure type</label>
          <select id="type" className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>{types.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className="label" htmlFor="trig">Possible trigger</label>
          <select id="trig" className="input" value={trigger} onChange={(e) => setTrigger(e.target.value)}>
            <option value="all">All triggers</option>{triggers.map((t) => <option key={t}>{t}</option>)}</select></div>
      </div>

      {error && <p role="alert" className="ui-card border-danger-100 bg-danger-50 text-sm text-danger-600">{error}</p>}
      {loading && <p className="text-sm text-ink-muted">Loading...</p>}
      {!loading && rows.length === 0 && (
        <p className="ui-card text-center text-sm text-ink-muted">
          {seizures.length === 0 ? "No seizures recorded yet." : "No seizures match these filters."}
        </p>
      )}

      {Object.entries(groups).map(([m, items]) => (
        <section key={m} className="mb-5">
          <h2 className="mb-2 mt-0 text-sm font-semibold">{m}</h2>
          <ul className="m-0 list-none space-y-2 p-0">
            {items.map((r) => (
              <li key={r.id} className="ui-card flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="m-0 flex flex-wrap items-center gap-2 text-sm">{when(r.date)} <span className="badge-brand">{r.type}</span></p>
                  <p className="mb-0 mt-1 text-xs text-ink-muted">
                    Duration: {formatDuration(r.durationSeconds)}
                    {r.triggers.length > 0 && <> · Possible trigger: {r.triggers.join(", ")}</>}
                    {r.recovery && <> · Recovery: {r.recovery}</>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!loading && <p className="text-center text-xs text-ink-muted">Showing {rows.length} of {seizures.length} seizures</p>}
    </div>
  );
}