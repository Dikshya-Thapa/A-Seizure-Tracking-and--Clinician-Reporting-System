import { useState } from "react";
import { Check, Plus, SkipForward, Square } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { usePatientData } from "../hooks/usePatientData";
import { useMedications } from "../hooks/useMedications";

const FREQUENCIES = [
  { value: "1", label: "Once a day", times: ["08:00"] },
  { value: "2", label: "Twice a day", times: ["08:00", "20:00"] },
  { value: "3", label: "Three times a day", times: ["08:00", "14:00", "20:00"] },
];

const isOverdue = (d) => d.status === "pending" && new Date(d.scheduledAt).getTime() < Date.now() - 2 * 3600000;
const fmtTime = (t) => (t ? new Date(t).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) : "");

export default function Medication() {
  const { patient } = usePatientData();
  const patientId = patient?._id || patient?.id;
  const { loading, error, meds, doses, adherence, mark, add, stop } = useMedications(patientId);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [f, setF] = useState({ name: "", dose: "", frequency: "1" });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const times = FREQUENCIES.find((x) => x.value === f.frequency).times;
      await add({ name: f.name.trim(), dose: f.dose.trim(), times });
      setF({ name: "", dose: "", frequency: "1" });
      setShowForm(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not add the medication.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="Medication" subtitle="Track daily doses and see how consistently they are taken."
        action={<button className="btn-primary px-3 py-2 text-xs" onClick={() => setShowForm((v) => !v)}><Plus size={14} /> Add medication</button>} />

      <p className="m-0 text-xs text-ink-muted">Medication records are kept on this device for now. Do not change your medication without your doctor's advice.</p>
      {error && <p role="alert" className="ui-card border-danger-100 bg-danger-50 text-sm text-danger-600">{error}</p>}

      {showForm && (
        <form onSubmit={submit} className="ui-card space-y-4">
          <h2 className="m-0 text-base font-semibold">New medication</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label" htmlFor="mname">Name</label>
              <input id="mname" className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="mdose">Dose</label>
              <input id="mdose" className="input" placeholder="e.g. 500 mg" required value={f.dose} onChange={(e) => setF({ ...f, dose: e.target.value })} /></div>
            <div><label className="label" htmlFor="mfreq">How often</label>
              <select id="mfreq" className="input" value={f.frequency} onChange={(e) => setF({ ...f, frequency: e.target.value })}>
                {FREQUENCIES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select></div>
          </div>
          {formError && <p role="alert" className="m-0 text-sm text-danger-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <section className="ui-card md:col-span-2">
          <h2 className="m-0 mb-3 text-base font-medium">Today's doses</h2>
          {loading ? <p className="m-0 text-sm text-ink-muted">Loading...</p>
            : doses.length === 0 ? <p className="m-0 text-sm text-ink-muted">No doses scheduled for today.</p>
            : (
              <ul className="m-0 list-none space-y-2 p-0">
                {doses.map((d) => {
                  const id = d.id;
                  const done = d.status === "taken" || d.status === "skipped";
                  return (
                    <li key={id} className="flex items-center justify-between gap-3 rounded-lg border border-solid border-line p-3">
                      <div>
                        <p className="m-0 text-sm font-medium">{d.name} {d.dose}</p>
                        <p className="m-0 text-xs text-ink-muted">{fmtTime(d.scheduledAt)}</p>
                      </div>
                      {done ? (
                        <span className={d.status === "taken" ? "badge-success" : "badge-brand"}>{d.status === "taken" ? "Taken" : "Skipped"}</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {isOverdue(d) && <span className="badge-danger">Overdue</span>}
                          <button className="btn-soft px-3 py-1.5 text-xs" onClick={() => mark(id, "taken")}><Check size={13} /> Taken</button>
                          <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => mark(id, "skipped")}><SkipForward size={13} /> Skip</button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
        </section>

        <section className="ui-card">
          <h2 className="m-0 mb-1 text-base font-medium">30-day adherence</h2>
          <p className="m-0 text-3xl font-semibold">{adherence == null ? "—" : `${Math.round(adherence)}%`}</p>
          <p className="mb-0 mt-1 text-xs text-ink-muted">Share of scheduled doses marked as taken.</p>
        </section>
      </div>

      <section className="ui-card">
        <h2 className="m-0 mb-3 text-base font-medium">Current medications</h2>
        {meds.length === 0 ? <p className="m-0 text-sm text-ink-muted">{loading ? "Loading..." : "No medications added yet."}</p> : (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {meds.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-medium">{m.name} <span className="font-normal text-ink-muted">{m.dose}</span></span>
                <span className="flex items-center gap-3 text-xs text-ink-muted">{(m.times || []).join(", ")}
                  <button className="btn-secondary px-2.5 py-1.5 text-xs" onClick={() => window.confirm(`Stop ${m.name}?`) && stop(m.id)}><Square size={12} /> Stop</button></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}