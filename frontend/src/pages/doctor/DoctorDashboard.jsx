import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useLoad } from "../../hooks/useLoad";
import { getPatients, getAppointments } from "../../api/doctor";
import { fmtDayTime, fmtDateTime } from "../../utils/format";

const DAY = 86400000;
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

export default function DoctorDashboard() {
  const { name } = useCurrentUser();
  const [data, reload] = useLoad(async () => ({ patients: await getPatients(), appts: await getAppointments() }));
  const patients = data?.patients || [];
  const appts = data?.appts || [];
  const now = Date.now();

  const requests = appts.filter((a) => a.status === "requested");
  const today = appts.filter((a) => a.status === "confirmed" && sameDay(a.startsAt, now));
  const upcoming = appts.filter((a) => a.status === "confirmed" && new Date(a.startsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 4);
  const recent = patients
    .flatMap((p) => p.seizures.map((s) => ({ ...s, patientId: p.id, patientName: p.name })))
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const weekCount = patients.reduce((n, p) => n + p.seizures.filter((s) => now - new Date(s.date) < 7 * DAY).length, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title={`Hello, ${name.split(" ").slice(-1)[0]}`} subtitle="Your patients and appointments at a glance." />
      <DemoNotice onChange={reload} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Patients", patients.length, "/doctor/patients"],
          ["Appointment requests", requests.length, "/doctor/appointments"],
          ["Appointments today", today.length, "/doctor/appointments"],
          ["Seizures this week", weekCount, "/doctor/patients"],
        ].map(([label, value, to]) => (
          <Link key={label} to={to} className="ui-card p-4 no-underline">
            <p className="m-0 text-xs text-ink-muted">{label}</p>
            <p className="mb-0 mt-1 text-xl font-semibold text-ink">{value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="ui-card">
          <h2 className="m-0 mb-3 text-base font-medium">Upcoming appointments</h2>
          {upcoming.length === 0 ? <p className="m-0 text-sm text-ink-muted">No confirmed appointments.</p> : (
            <ul className="m-0 list-none divide-y divide-line p-0">
              {upcoming.map((a) => (
                <li key={a.id} className="py-2.5 text-sm">
                  <span className="font-medium">{a.patientName}</span>
                  <span className="block text-xs text-ink-muted">{fmtDayTime(a.startsAt)} · {a.type === "video" ? "Video" : "In person"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="ui-card">
          <h2 className="m-0 mb-3 text-base font-medium">Recent seizure activity</h2>
          {recent.length === 0 ? <p className="m-0 text-sm text-ink-muted">No seizures recorded by your patients.</p> : (
            <ul className="m-0 list-none divide-y divide-line p-0">
              {recent.map((s) => (
                <li key={s.id} className="py-2.5 text-sm">
                  <Link to={`/doctor/patients/${s.patientId}`} className="font-medium text-ink">{s.patientName}</Link>
                  <span className="block text-xs text-ink-muted">{s.type} · {fmtDateTime(s.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}