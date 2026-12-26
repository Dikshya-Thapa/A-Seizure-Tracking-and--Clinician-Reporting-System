import { useRef, useState } from "react";
import { Printer } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getPatients } from "../../api/doctor";
import { formatDuration } from "../../hooks/usePatientData";
import { printElement } from "../../utils/printHtml";
import { fmtDate, fmtDateTime } from "../../utils/format";
import { APP_NAME } from "../../config/app";

const DAY = 86400000;
const PERIODS = [["30", "Last 30 days"], ["90", "Last 90 days"], ["180", "Last 6 months"], ["all", "All time"]];

export default function DoctorReports() {
  const [patients, reload] = useLoad(getPatients);
  const [pid, setPid] = useState("");
  const [period, setPeriod] = useState("90");
  const ref = useRef(null);

  const patient = (patients || []).find((p) => p.id === (pid || patients?.[0]?.id));
  const cutoff = period === "all" ? 0 : Date.now() - Number(period) * DAY;
  const rows = patient ? patient.seizures.filter((s) => new Date(s.date) >= cutoff) : [];
  const durations = rows.map((r) => r.durationSeconds).filter((x) => x != null);
  const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null;
  const count = (list) => Object.entries(list.reduce((m, x) => ({ ...m, [x]: (m[x] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="Reports" subtitle="Summaries of the records your patients share with you." />
      <DemoNotice onChange={reload} />
      {patient && (
        <>
          <div className="ui-card flex flex-wrap items-end gap-3">
            <div className="min-w-[12rem]"><label className="label" htmlFor="rp">Patient</label>
              <select id="rp" className="input" value={patient.id} onChange={(e) => setPid(e.target.value)}>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
            <div className="min-w-[12rem]"><label className="label" htmlFor="rper">Period</label>
              <select id="rper" className="input" value={period} onChange={(e) => setPeriod(e.target.value)}>{PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <button className="btn-primary" disabled={!rows.length} onClick={() => printElement(ref.current, `${APP_NAME} report`)}><Printer size={15} /> Print or save as PDF</button>
          </div>
          <article ref={ref} className="ui-card space-y-4 p-6">
            <header className="border-0 border-b border-solid border-line pb-3">
              <p className="m-0 text-xs font-medium uppercase tracking-wide text-brand-700">{APP_NAME} seizure report</p>
              <h2 className="mb-0 mt-1 text-xl font-semibold">{patient.name}</h2>
              <p className="mb-0 mt-1 text-sm text-ink-muted">Age {patient.age} · {PERIODS.find(([v]) => v === period)[1]} · Created {fmtDate(new Date())}</p>
            </header>
            {rows.length === 0 ? <p className="m-0 text-sm text-ink-muted">No seizures in this period.</p> : (
              <>
                <p className="m-0 text-sm">Total seizures: <strong>{rows.length}</strong> · Average duration: <strong>{avg == null ? "Not recorded" : formatDuration(avg)}</strong></p>
                <p className="m-0 text-sm">Types: {count(rows.map((r) => r.type)).map(([t, c]) => `${t} (${c})`).join(", ")}</p>
                <p className="m-0 text-sm">Triggers noted: {count(rows.flatMap((r) => [...new Set(r.triggers)])).map(([t, c]) => `${t} (${c})`).join(", ") || "none"}</p>
                <table className="w-full border-collapse text-left text-xs">
                  <thead><tr className="border-0 border-b border-solid border-line text-ink-muted">{["Date and time", "Type", "Duration", "Triggers", "Recovery"].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}</tr></thead>
                  <tbody>{rows.map((r) => <tr key={r.id} className="border-0 border-b border-solid border-line"><td className="py-2 pr-3">{fmtDateTime(r.date)}</td><td className="py-2 pr-3">{r.type}</td><td className="py-2 pr-3">{formatDuration(r.durationSeconds)}</td><td className="py-2 pr-3">{r.triggers.join(", ") || "-"}</td><td className="py-2">{r.recovery || "-"}</td></tr>)}</tbody>
                </table>
              </>
            )}
            <p className="m-0 text-xs text-ink-muted">Based on records entered by the patient or caregiver. Not a diagnosis.</p>
          </article>
        </>
      )}
    </div>
  );
}