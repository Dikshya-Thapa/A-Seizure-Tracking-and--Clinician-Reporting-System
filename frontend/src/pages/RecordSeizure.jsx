import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Stepper from "../components/Stepper";
import { createSeizure } from "../api/seizures";
import { usePatientData } from "../hooks/usePatientData";

const STEPS = ["When", "Details", "Triggers", "Recovery"];
const TYPES = [
  ["focal", "Focal"],
  ["generalized_tonic_clonic", "Generalised tonic-clonic"],
  ["absence", "Absence"],
  ["myoclonic", "Myoclonic"],
  ["atonic", "Atonic"],
  ["unknown", "Not sure"],
];
const TRIGGERS = ["Lack of sleep", "Missed medication", "Stress", "Illness or fever", "Alcohol", "Flashing lights", "Menstrual cycle", "Other"];
const RECOVERY = [
  ["quick", "Recovered quickly"],
  ["confused", "Confused"],
  ["tired", "Very tired"],
  ["headache", "Headache"],
  ["medical_help", "Needed medical help"],
];

const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);

export default function RecordSeizure() {
  const navigate = useNavigate();
  const { state } = useLocation(); // Emergency Mode passes the timed duration here
  const { loading, patient } = usePatientData();
  const clientId = useRef(crypto.randomUUID()); // makes a retried save idempotent
  const fromTimer = state?.durationSeconds || 0;

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({
    date: today(), time: nowTime(),
    h: Math.floor(fromTimer / 3600), m: Math.floor((fromTimer % 3600) / 60), s: fromTimer % 60,
    type: "", notes: "", triggers: [], recovery: "", recoveryMinutes: "",
  });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const num = (k) => (e) => set(k, Math.max(0, Number(e.target.value) || 0));
  const toggleTrigger = (t) => set("triggers", f.triggers.includes(t) ? f.triggers.filter((x) => x !== t) : [...f.triggers, t]);

  async function submit(e) {
    e.preventDefault();
    if (step < STEPS.length - 1) return setStep(step + 1);
    if (!patient) return setError("Add a profile on the Home page before recording.");
    setSaving(true);
    setError("");
    try {
      // TODO: if your offline queue (db.js / sync.js) exposes a save function, call that instead.
      await createSeizure({
        clientId: clientId.current,
        patient: patient._id,
        startedAt: new Date(`${f.date}T${f.time}`).toISOString(),
        durationSeconds: f.h * 3600 + f.m * 60 + f.s,
        type: f.type || "unknown",
        triggers: f.triggers,
        notes: f.notes || undefined,
        recovery: f.recovery || undefined,
        recoveryMinutes: f.recoveryMinutes ? Number(f.recoveryMinutes) : undefined,
      });
      navigate("/app/history");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Record a Seizure"
        subtitle={patient ? `Recording for ${patient.name}. Capture details calmly at your own pace.` : "Capture details calmly at your own pace."} />
      {!loading && !patient && (
        <p className="ui-card mb-4 text-sm">You need a profile first. <Link to="/app" className="text-brand-700">Go to Home to add one</Link>.</p>
      )}
      <Stepper steps={STEPS} current={step} />

      <form onSubmit={submit} className="ui-card mt-4 space-y-5">
        {step === 0 && (
          <>
            <div>
              <h2 className="m-0 text-base font-semibold">When did it happen?</h2>
              <p className="mb-0 mt-1 text-sm text-ink-muted">Approximate times are helpful if you are unsure of the exact minute.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="date">Date</label>
                <input id="date" type="date" className="input" value={f.date} max={today()} onChange={(e) => set("date", e.target.value)} /></div>
              <div><label className="label" htmlFor="time">Time</label>
                <input id="time" type="time" className="input" value={f.time} onChange={(e) => set("time", e.target.value)} /></div>
            </div>
            <div>
              <span className="label">Duration</span>
              <div className="grid grid-cols-3 gap-3">
                {[["h", "Hours"], ["m", "Minutes"], ["s", "Seconds"]].map(([k, l]) => (
                  <div key={k}>
                    <input type="number" min="0" aria-label={l} className="input" value={f[k]} onChange={num(k)} />
                    <p className="hint">{l}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg bg-brand-50 p-4">
              <div>
                <p className="m-0 text-sm font-medium">Seizure is currently happening</p>
                <p className="m-0 text-xs text-ink-muted">Switch to Emergency Mode for a live timer and first aid guidance.</p>
              </div>
              <button type="button" className="btn-danger px-3 py-1.5 text-xs" onClick={() => navigate("/app/emergency")}>Open</button>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="m-0 text-base font-semibold">What happened?</h2>
            <div>
              <label className="label" htmlFor="type">Seizure type</label>
              <select id="type" className="input" value={f.type} onChange={(e) => set("type", e.target.value)}>
                <option value="">Select if known</option>
                {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="notes">Notes</label>
              <textarea id="notes" rows={4} className="input" placeholder="What did you or the person experience?" value={f.notes} onChange={(e) => set("notes", e.target.value)} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <h2 className="m-0 text-base font-semibold">Possible triggers</h2>
              <p className="mb-0 mt-1 text-sm text-ink-muted">Select anything that may have contributed. Skip if unsure.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {TRIGGERS.map((t) => {
                const on = f.triggers.includes(t);
                return (
                  <button key={t} type="button" aria-pressed={on} onClick={() => toggleTrigger(t)}
                    className={`cursor-pointer rounded-full border border-solid px-3 py-1.5 text-sm ${on ? "border-brand-500 bg-brand-100 text-brand-700" : "border-line bg-white text-ink"}`}>{t}</button>
                );
              })}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="m-0 text-base font-semibold">Recovery</h2>
            <div>
              <label className="label" htmlFor="rec">How was the recovery?</label>
              <select id="rec" className="input" value={f.recovery} onChange={(e) => set("recovery", e.target.value)}>
                <option value="">Select</option>
                {RECOVERY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="recm">Minutes until back to normal</label>
              <input id="recm" type="number" min="0" className="input" value={f.recoveryMinutes} onChange={(e) => set("recoveryMinutes", e.target.value)} />
            </div>
          </>
        )}

        {error && <p role="alert" className="m-0 text-sm text-danger-600">{error}</p>}

        <div className="flex items-center justify-end gap-2 border-0 border-t border-solid border-line pt-4">
          {step > 0 && <button type="button" className="btn-secondary" onClick={() => setStep(step - 1)}>Back</button>}
          <button className="btn-primary" disabled={saving}>
            {step < STEPS.length - 1 ? <>Next: {STEPS[step + 1]} <ArrowRight size={15} /></> : saving ? "Saving..." : "Save seizure"}
          </button>
        </div>
      </form>
    </div>
  );
}