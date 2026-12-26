import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import Bars from "../../components/Bars";
import { useLoad } from "../../hooks/useLoad";
import { getPatient } from "../../api/doctor";
import { formatDuration } from "../../hooks/usePatientData";
import { wilson } from "../../utils/stats";
import { fmtDateTime } from "../../utils/format";

const MIN_SAMPLE = 10;
const pct = (x) => `${Math.round(x * 100)}%`;

export default function DoctorPatientDetail() {
  const { id } = useParams();
  const [patient] = useLoad(() => getPatient(id), [id]);

  if (patient === null) return <p className="text-sm text-ink-muted">Loading...</p>;
  if (!patient) return <p className="ui-card text-sm">Patient not found. <Link to="/doctor/patients">Back to patients</Link></p>;

  const rows = patient.seizures;
  const total = rows.length;
  const durations = rows.map((s) => s.durationSeconds).filter((x) => x != null);
  const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null;

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
    months.push({ y: d.getFullYear(), m: d.getMonth(), label: d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), value: 0 });
  }
  rows.forEach((s) => { const d = new Date(s.date); const slot = months.find((x) => x.y === d.getFullYear() && x.m === d.getMonth()); if (slot) slot.value += 1; });

  const typeCount = {};
  rows.forEach((s) => { typeCount[s.type] = (typeCount[s.type] || 0) + 1; });
  const byType = Object.entries(typeCount).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

  const trig = {};
  rows.forEach((s) => new Set(s.triggers).forEach((t) => { trig[t] = (trig[t] || 0) + 1; }));
  const tested = Object.entries(trig).filter(([, c]) => c >= 2);
  const triggers = tested.map(([name, count]) => ({ name, count, ci: wilson(count, total, tested.length) })).sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link to="/doctor/patients" className="inline-flex items-center gap-1 text-sm text-ink-muted no-underline"><ArrowLeft size={14} /> Patients</Link>
      <PageHeader title={patient.name} subtitle={`Age ${patient.age}`} action={<Link to="/doctor/messages" className="btn-secondary px-3 py-2 text-xs">Message</Link>} />

      <div className="grid gap-3 sm:grid-cols-3">
        {[["Seizures recorded", total], ["Average duration", avg == null ? "Not recorded" : formatDuration(avg)], ["Last seizure", total ? fmtDateTime(rows[0].date) : "None"]].map(([l, v]) => (
          <div key={l} className="ui-card p-4"><p className="m-0 text-xs text-ink-muted">{l}</p><p className="mb-0 mt-1 text-base font-semibold">{v}</p></div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="ui-card"><h2 className="m-0 mb-3 text-base font-medium">Seizures per month</h2><Bars rows={months} label="Seizures per month" /></section>
        <section className="ui-card"><h2 className="m-0 mb-3 text-base font-medium">By seizure type</h2>{byType.length ? <Bars rows={byType} label="Seizures by type" /> : <p className="m-0 text-sm text-ink-muted">None recorded.</p>}</section>
      </div>

      <section className="ui-card">
        <h2 className="m-0 mb-3 text-base font-medium">Possible triggers noted</h2>
        {total < MIN_SAMPLE ? (
          <p className="m-0 rounded-lg bg-brand-50 p-3 text-sm text-brand-700">Only {total} seizures recorded. Trigger percentages need at least {MIN_SAMPLE}.</p>
        ) : triggers.length === 0 ? <p className="m-0 text-sm text-ink-muted">No trigger was noted more than once.</p> : (
          <table className="w-full border-collapse text-left text-sm">
            <thead><tr className="border-0 border-b border-solid border-line text-xs text-ink-muted"><th className="py-2 font-medium">Trigger</th><th className="py-2 font-medium">Seizures</th><th className="py-2 font-medium">95% interval (adjusted for {triggers.length})</th></tr></thead>
            <tbody>{triggers.map((t) => (
              <tr key={t.name} className="border-0 border-b border-solid border-line"><td className="py-2.5 font-medium">{t.name}</td><td className="py-2.5">{t.count} of {total} ({pct(t.count / total)})</td><td className="py-2.5 text-ink-muted">{pct(t.ci.low)} to {pct(t.ci.high)}</td></tr>
            ))}</tbody>
          </table>
        )}
        <p className="mb-0 mt-3 text-xs text-ink-muted">Shows what was noted with seizures, not what caused them.</p>
      </section>

      <section className="ui-card">
        <h2 className="m-0 mb-3 text-base font-medium">Seizure log</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead><tr className="border-0 border-b border-solid border-line text-ink-muted">{["Date and time", "Type", "Duration", "Triggers", "Recovery"].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-0 border-b border-solid border-line"><td className="py-2 pr-3">{fmtDateTime(r.date)}</td><td className="py-2 pr-3">{r.type}</td><td className="py-2 pr-3">{formatDuration(r.durationSeconds)}</td><td className="py-2 pr-3">{r.triggers.join(", ") || "-"}</td><td className="py-2">{r.recovery || "-"}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}