import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Printer } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { usePatientData, formatDuration } from "../hooks/usePatientData";
import { getAdherence } from "../api/medications";
import { printElement } from "../utils/printHtml";
import { APP_NAME } from "../config/app";

const DAY = 86400000;
const PERIODS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "180", label: "Last 6 months" },
  { value: "365", label: "Last 12 months" },
  { value: "all", label: "All time" },
];
const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fmtDateTime = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export default function Reports() {
  const { loading, error, patient, seizures } = usePatientData();
  const [period, setPeriod] = useState("90");
  const [adherence, setAdherence] = useState(null);
  const reportRef = useRef(null);
  const patientId = patient?._id;

  useEffect(() => {
    if (!patientId) return;
    getAdherence(patientId, 30).then((a) => setAdherence(a.percent)).catch(() => setAdherence(null));
  }, [patientId]);

  const report = useMemo(() => {
    const cutoff = period === "all" ? 0 : Date.now() - Number(period) * DAY;
    const rows = seizures.filter((s) => s.date && new Date(s.date).getTime() >= cutoff).sort((a, b) => new Date(b.date) - new Date(a.date));
    const durations = rows.map((r) => r.durationSeconds).filter((x) => x != null);
    const count = (list) => {
      const m = {};
      list.forEach((x) => { m[x] = (m[x] || 0) + 1; });
      return Object.entries(m).sort((a, b) => b[1] - a[1]);
    };
    return {
      rows,
      avg: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null,
      longest: durations.length ? Math.max(...durations) : null,
      types: count(rows.map((r) => r.type)),
      triggers: count(rows.flatMap((r) => [...new Set(r.triggers)])),
    };
  }, [seizures, period]);

  const periodLabel = PERIODS.find((p) => p.value === period).label;

  function downloadCsv() {
    const head = ["Date and time", "Type", "Duration (seconds)", "Possible triggers", "Recovery", "Recovery (minutes)", "Notes"];
    const lines = report.rows.map((r) => [fmtDateTime(r.date), r.type, r.durationSeconds ?? "", r.triggers.join("; "), r.recovery, r.recoveryMinutes ?? "", r.notes].map(csvCell).join(","));
    const blob = new Blob(["\uFEFF" + [head.map(csvCell).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `seizure-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="Reports" subtitle="Create a summary to share with your doctor." />

      {error && <p role="alert" className="ui-card border-danger-100 bg-danger-50 text-sm text-danger-600">{error}</p>}
      {loading && <p className="text-sm text-ink-muted">Loading...</p>}
      {!loading && !patient && <p className="ui-card text-center text-sm text-ink-muted">Create a profile on the Home page to generate reports.</p>}

      {patient && (
        <>
          <div className="ui-card flex flex-wrap items-end gap-3">
            <div className="min-w-[12rem]">
              <label className="label" htmlFor="rperiod">Report period</label>
              <select id="rperiod" className="input" value={period} onChange={(e) => setPeriod(e.target.value)}>
                {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <button className="btn-primary" disabled={!report.rows.length} onClick={() => printElement(reportRef.current, `${APP_NAME} report`)}><Printer size={15} /> Print or save as PDF</button>
            <button className="btn-secondary" disabled={!report.rows.length} onClick={downloadCsv}><Download size={15} /> Download CSV</button>
          </div>

          <article ref={reportRef} className="ui-card space-y-5 p-6">
            <header className="border-0 border-b border-solid border-line pb-4">
              <p className="m-0 text-xs font-medium uppercase tracking-wide text-brand-700">{APP_NAME} seizure report</p>
              <h2 className="mb-0 mt-1 text-xl font-semibold">{patient.name}</h2>
              <p className="mb-0 mt-1 text-sm text-ink-muted">
                {patient.dateOfBirth ? `Date of birth: ${fmtDate(patient.dateOfBirth)} · ` : ""}Period: {periodLabel} · Created {fmtDate(new Date())}
              </p>
            </header>

            {report.rows.length === 0 ? (
              <p className="m-0 text-sm text-ink-muted">No seizures were recorded in this period.</p>
            ) : (
              <>
                <section>
                  <h3 className="m-0 mb-2 text-sm font-semibold">Summary</h3>
                  <ul className="m-0 grid list-none gap-2 p-0 text-sm sm:grid-cols-2">
                    <li>Total seizures: <strong>{report.rows.length}</strong></li>
                    <li>Average duration: <strong>{report.avg == null ? "Not recorded" : formatDuration(report.avg)}</strong></li>
                    <li>Longest seizure: <strong>{report.longest == null ? "Not recorded" : formatDuration(report.longest)}</strong></li>
                    <li>Medication taken (last 30 days): <strong>{adherence == null ? "No data" : `${Math.round(adherence)}%`}</strong></li>
                  </ul>
                </section>

                <section className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="m-0 mb-2 text-sm font-semibold">Seizure types</h3>
                    <ul className="m-0 list-none space-y-1 p-0 text-sm">{report.types.map(([t, c]) => <li key={t}>{t}: {c}</li>)}</ul>
                  </div>
                  <div>
                    <h3 className="m-0 mb-2 text-sm font-semibold">Possible triggers noted</h3>
                    {report.triggers.length ? <ul className="m-0 list-none space-y-1 p-0 text-sm">{report.triggers.map(([t, c]) => <li key={t}>{t}: {c}</li>)}</ul> : <p className="m-0 text-sm text-ink-muted">None noted.</p>}
                  </div>
                </section>

                <section>
                  <h3 className="m-0 mb-2 text-sm font-semibold">Seizure log</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-0 border-b border-solid border-line text-ink-muted">
                          {["Date and time", "Type", "Duration", "Triggers", "Recovery", "Notes"].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {report.rows.map((r) => (
                          <tr key={r.id} className="border-0 border-b border-solid border-line align-top">
                            <td className="py-2 pr-3">{fmtDateTime(r.date)}</td>
                            <td className="py-2 pr-3">{r.type}</td>
                            <td className="py-2 pr-3">{formatDuration(r.durationSeconds)}</td>
                            <td className="py-2 pr-3">{r.triggers.join(", ") || "-"}</td>
                            <td className="py-2 pr-3">{r.recovery ? `${r.recovery}${r.recoveryMinutes != null ? ` (${r.recoveryMinutes} min)` : ""}` : "-"}</td>
                            <td className="py-2">{r.notes || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
            <p className="m-0 text-xs text-ink-muted">Based on records entered by the patient or caregiver. This summary supports a clinical conversation and is not a diagnosis.</p>
          </article>
        </>
      )}
    </div>
  );
}