import { Check, Video, X } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getAppointments, updateAppointment } from "../../api/doctor";
import { fmtDayTime } from "../../utils/format";

const STATUS_LABEL = { requested: "Requested", confirmed: "Confirmed", declined: "Declined", completed: "Completed", cancelled: "Cancelled" };

function Row({ a, children }) {
  return (
    <li className="ui-card flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="m-0 flex flex-wrap items-center gap-2 text-sm font-medium">{a.patientName}
          <span className="badge-brand">{a.type === "video" ? "Video" : "In person"}</span>
          {!["requested", "confirmed"].includes(a.status) && <span className="badge-brand">{STATUS_LABEL[a.status]}</span>}
        </p>
        <p className="mb-0 mt-1 text-xs text-ink-muted">{fmtDayTime(a.startsAt)}{a.reason && <> · {a.reason}</>}</p>
      </div>
      <div className="flex gap-2">{children}</div>
    </li>
  );
}

export default function DoctorAppointments() {
  const [appts, reload] = useLoad(getAppointments);
  const list = appts || [];
  const now = new Date();
  const set = async (id, status) => { await updateAppointment(id, { status }); reload(); };

  const requests = list.filter((a) => a.status === "requested").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const upcoming = list.filter((a) => a.status === "confirmed" && new Date(a.startsAt) > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = list.filter((a) => !requests.includes(a) && !upcoming.includes(a)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Appointments" subtitle="Confirm requests and join video visits." />
      <DemoNotice onChange={reload} />

      <section>
        <h2 className="mb-2 mt-0 text-sm font-semibold">Requests ({requests.length})</h2>
        {requests.length === 0 ? <p className="ui-card text-sm text-ink-muted">No new requests.</p> : (
          <ul className="m-0 list-none space-y-2 p-0">{requests.map((a) => (
            <Row key={a.id} a={a}>
              <button className="btn-soft px-3 py-1.5 text-xs" onClick={() => set(a.id, "confirmed")}><Check size={13} /> Confirm</button>
              <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => window.confirm("Decline this request?") && set(a.id, "declined")}><X size={13} /> Decline</button>
            </Row>))}</ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 mt-0 text-sm font-semibold">Upcoming</h2>
        {upcoming.length === 0 ? <p className="ui-card text-sm text-ink-muted">No confirmed appointments.</p> : (
          <ul className="m-0 list-none space-y-2 p-0">{upcoming.map((a) => (
            <Row key={a.id} a={a}>
              {a.room && <a className="btn-soft px-3 py-1.5 text-xs" href={`https://meet.jit.si/${a.room}`} target="_blank" rel="noopener noreferrer"><Video size={13} /> Join video</a>}
              <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => window.confirm("Cancel this appointment?") && set(a.id, "cancelled")}><X size={13} /> Cancel</button>
            </Row>))}</ul>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-2 mt-0 text-sm font-semibold">Past and closed</h2>
          <ul className="m-0 list-none space-y-2 p-0">{past.map((a) => <Row key={a.id} a={a} />)}</ul>
        </section>
      )}
    </div>
  );
}