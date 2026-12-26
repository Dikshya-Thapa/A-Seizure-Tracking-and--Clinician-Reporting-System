import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import { getAvailability, saveAvailability, DAYS } from "../../api/doctor";

const todayStr = () => new Date().toISOString().slice(0, 10);

export default function DoctorAvailability() {
  const [a, setA] = useState(null);
  const [off, setOff] = useState("");
  const [msg, setMsg] = useState(null);

  useEffect(() => { getAvailability().then(setA); }, []);
  if (!a) return <p className="text-sm text-ink-muted">Loading...</p>;

  const setDay = (k, patch) => setA({ ...a, days: { ...a.days, [k]: { ...a.days[k], ...patch } } });
  const invalid = DAYS.some(([k]) => a.days[k].on && a.days[k].end <= a.days[k].start);

  async function save(e) {
    e.preventDefault();
    await saveAvailability(a);
    setMsg("Availability saved.");
    setTimeout(() => setMsg(null), 2500);
  }
  const addOff = () => {
    if (!off || a.timeOff.includes(off)) return;
    setA({ ...a, timeOff: [...a.timeOff, off].sort() });
    setOff("");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Availability" subtitle="Set the hours when patients can book you." />
      <form onSubmit={save} className="space-y-5">
        <section className="ui-card space-y-3">
          <h2 className="m-0 text-base font-semibold">Weekly hours</h2>
          {DAYS.map(([k, label]) => {
            const d = a.days[k];
            const bad = d.on && d.end <= d.start;
            return (
              <div key={k} className="flex flex-wrap items-center gap-3 border-0 border-b border-solid border-line pb-3 last:border-0 last:pb-0">
                <label className="m-0 flex w-32 items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={d.on} onChange={(e) => setDay(k, { on: e.target.checked })} /> {label}
                </label>
                {d.on ? (
                  <>
                    <div><label className="sr-only" htmlFor={`s-${k}`}>{label} start</label><input id={`s-${k}`} type="time" className="input w-auto" value={d.start} onChange={(e) => setDay(k, { start: e.target.value })} /></div>
                    <span className="text-sm text-ink-muted">to</span>
                    <div><label className="sr-only" htmlFor={`e-${k}`}>{label} end</label><input id={`e-${k}`} type="time" className="input w-auto" value={d.end} onChange={(e) => setDay(k, { end: e.target.value })} /></div>
                    {bad && <span role="alert" className="text-xs text-danger-600">End must be after start.</span>}
                  </>
                ) : <span className="text-sm text-ink-muted">Not available</span>}
              </div>
            );
          })}
        </section>

        <section className="ui-card space-y-3">
          <div><label className="label" htmlFor="slot">Appointment length</label>
            <select id="slot" className="input w-auto" value={a.slot} onChange={(e) => setA({ ...a, slot: Number(e.target.value) })}>
              {[15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}</select></div>
        </section>

        <section className="ui-card space-y-3">
          <h2 className="m-0 text-base font-semibold">Days off</h2>
          <div className="flex flex-wrap items-end gap-2">
            <div><label className="label" htmlFor="off">Date</label><input id="off" type="date" className="input" min={todayStr()} value={off} onChange={(e) => setOff(e.target.value)} /></div>
            <button type="button" className="btn-secondary" onClick={addOff} disabled={!off}><Plus size={15} /> Add</button>
          </div>
          {a.timeOff.length === 0 ? <p className="m-0 text-sm text-ink-muted">No days off set.</p> : (
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{a.timeOff.map((d) => (
              <li key={d} className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-1.5 text-sm">
                {new Date(`${d}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
                <button type="button" className="border-0 bg-transparent p-0 text-ink-muted" aria-label={`Remove ${d}`} onClick={() => setA({ ...a, timeOff: a.timeOff.filter((x) => x !== d) })}><Trash2 size={14} /></button>
              </li>))}</ul>
          )}
        </section>

        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={invalid}>Save availability</button>
          {msg && <p role="status" className="m-0 text-sm text-success-600">{msg}</p>}
        </div>
      </form>
    </div>
  );
}