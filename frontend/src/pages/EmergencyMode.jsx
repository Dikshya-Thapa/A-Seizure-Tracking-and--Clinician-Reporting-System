import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, Phone, Square } from "lucide-react";

const STEPS = [
  "Clear nearby dangerous objects.",
  "Cushion their head.",
  "Turn them gently onto their side.",
  "Do not restrain them.",
  "Do not place anything in their mouth.",
];
// TODO: load the patient's saved emergency contacts from your API
const CONTACTS = [];

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function EmergencyMode() {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const stop = () => navigate("/app/record", { state: { durationSeconds: seconds } });

  return (
     <div className="ui min-h-screen bg-surface p-5">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/app" className="btn-secondary px-3 py-1.5 text-xs"><ArrowLeft size={14} /> Back</Link>
          <span className="badge-danger"><Heart size={12} className="mr-1" /> Emergency Mode</span>
        </div>

        <section className="ui-card py-8 text-center">
          <h1 className="m-0 text-lg font-semibold">Seizure in progress</h1>
          <p className="my-3 text-5xl font-semibold tabular-nums" role="timer">{fmt(seconds)}</p>
          <p className="m-0 text-sm text-ink-muted">If the seizure lasts longer than 5 minutes, call emergency services immediately.</p>
          <button className="btn-danger mt-5" onClick={stop}><Square size={14} /> Stop timer and record</button>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="ui-card">
            <h2 className="m-0 mb-3 text-base font-medium">Keep the person safe</h2>
            <ol className="m-0 list-none space-y-2 p-0 text-sm">
              {STEPS.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-xs text-brand-700">{i + 1}</span>{s}
                </li>
              ))}
            </ol>
            <Link to="/first-aid" className="mt-4 inline-block text-xs text-brand-700">View full first aid guide</Link>
          </section>

          <section className="ui-card">
            <h2 className="m-0 mb-3 text-base font-medium">Emergency Contacts</h2>
            {CONTACTS.length === 0 && <p className="mb-3 mt-0 text-sm text-ink-muted">No contacts saved yet. Add them in your profile.</p>}
            {CONTACTS.map((c) => (
              <div key={c.id} className="mb-3 rounded-lg bg-surface p-3">
                <p className="m-0 text-sm font-medium">{c.name}</p>
                <p className="m-0 text-xs text-ink-muted">{c.relation}</p>
                <a href={`tel:${c.phone}`} className="btn-primary mt-3 w-full"><Phone size={14} /> Call {c.name}</a>
              </div>
            ))}
            <a href="tel:102" className="btn-secondary w-full border-danger-100 bg-danger-50 text-danger-600"><Phone size={14} /> Call Emergency Services</a>
          </section>
        </div>
      </div>
    </div>
  );
}