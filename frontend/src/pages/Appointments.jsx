import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, Video, MapPin, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { usePatientData } from "../hooks/usePatientData";
import { getAppointments, createAppointment, cancelAppointment } from "../api/appointments";

const fmt = (d) => new Date(d).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const EMPTY = { doctor: "", type: "video", date: "", time: "", reason: "" };

function Row({ a, onCancel }) {
  const upcoming = a.status === "booked" && new Date(a.startsAt) > new Date();
  return (
    <li className="ui-card flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="m-0 flex flex-wrap items-center gap-2 text-sm font-medium">
          {a.doctor}
          <span className="badge-brand">{a.type === "video" ? "Video" : "In person"}</span>
          {a.status === "cancelled" && <span className="badge-danger">Cancelled</span>}
        </p>
        <p className="mb-0 mt-1 text-xs text-ink-muted">{fmt(a.startsAt)}{a.reason && <> · {a.reason}</>}</p>
      </div>
      {upcoming && (
        <div className="flex gap-2">
          {a.room && (
            <a className="btn-soft px-3 py-1.5 text-xs" href={`https://meet.jit.si/${a.room}`} target="_blank" rel="noopener noreferrer"><Video size={13} /> Join video</a>
          )}
          <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => window.confirm("Cancel this appointment?") && onCancel(a.id)}><X size={13} /> Cancel</button>
        </div>
      )}
    </li>
  );
}

export default function Appointments() {
  const { patient } = usePatientData();
  const patientId = patient?._id;
  const [list, setList] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => { if (patientId) setList(await getAppointments(patientId)); }, [patientId]);
  useEffect(() => { load(); }, [load]);

  async function submit(e) {
    e.preventDefault();
    const startsAt = new Date(`${f.date}T${f.time}`);
    if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) return setFormError("Choose a date and time in the future.");
    await createAppointment(patientId, { doctor: f.doctor.trim(), type: f.type, startsAt: startsAt.toISOString(), reason: f.reason.trim() });
    setF(EMPTY); setFormError(""); setShowForm(false);
    load();
  }
  const cancel = async (id) => { await cancelAppointment(patientId, id); load(); };

  const now = new Date();
  const upcoming = list.filter((a) => a.status === "booked" && new Date(a.startsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = list.filter((a) => !upcoming.includes(a)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Appointments" subtitle={patient ? `Appointments for ${patient.name}.` : "Plan visits with your doctor."}
        action={patient && <button className="btn-primary px-3 py-2 text-xs" onClick={() => setShowForm((v) => !v)}><CalendarPlus size={14} /> Book</button>} />

      {!patient && <p className="ui-card text-center text-sm text-ink-muted">Create a profile on the Home page to manage appointments.</p>}
      <p className="m-0 text-xs text-ink-muted">Appointments are kept on this device for now. Booking with verified doctors and online payment will be added.</p>

      {showForm && (
        <form onSubmit={submit} className="ui-card space-y-4">
          <h2 className="m-0 text-base font-semibold">New appointment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="adoc">Doctor or clinic</label>
              <input id="adoc" className="input" required value={f.doctor} onChange={(e) => setF({ ...f, doctor: e.target.value })} /></div>
            <div><label className="label" htmlFor="adate">Date</label>
              <input id="adate" type="date" className="input" required min={todayStr()} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
            <div><label className="label" htmlFor="atime">Time</label>
              <input id="atime" type="time" className="input" required value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></div>
            <div><label className="label" htmlFor="atype">Visit type</label>
              <select id="atype" className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>
                <option value="video">Video call</option><option value="in_person">In person</option></select></div>
            <div><label className="label" htmlFor="areason">Reason (optional)</label>
              <input id="areason" className="input" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></div>
          </div>
          {formError && <p role="alert" className="m-0 text-sm text-danger-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary">Save appointment</button>
          </div>
        </form>
      )}

      {patient && (
        <>
          <section>
            <h2 className="mb-2 mt-0 text-sm font-semibold">Upcoming</h2>
            {upcoming.length === 0 ? <p className="ui-card flex items-center gap-2 text-sm text-ink-muted"><MapPin size={15} /> No upcoming appointments.</p>
              : <ul className="m-0 list-none space-y-2 p-0">{upcoming.map((a) => <Row key={a.id} a={a} onCancel={cancel} />)}</ul>}
          </section>
          {past.length > 0 && (
            <section>
              <h2 className="mb-2 mt-0 text-sm font-semibold">Past and cancelled</h2>
              <ul className="m-0 list-none space-y-2 p-0">{past.map((a) => <Row key={a.id} a={a} onCancel={cancel} />)}</ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}