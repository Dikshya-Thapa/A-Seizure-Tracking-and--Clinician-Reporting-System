import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getPatients } from "../../api/doctor";
import { fmtDate } from "../../utils/format";

const DAY = 86400000;

export default function DoctorPatients() {
  const [patients, reload] = useLoad(getPatients);
  const [q, setQ] = useState("");
  const list = (patients || []).filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title="Patients" subtitle="People who have shared their records with you." />
      <DemoNotice onChange={reload} />
      <div>
        <label className="sr-only" htmlFor="psearch">Search patients</label>
        <input id="psearch" className="input" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {patients && list.length === 0 && <p className="ui-card text-center text-sm text-ink-muted">{patients.length ? "No patient matches your search." : "No patients yet."}</p>}
      <ul className="m-0 list-none space-y-2 p-0">
        {list.map((p) => {
          const last = p.seizures[0];
          const recent = p.seizures.filter((s) => Date.now() - new Date(s.date) < 30 * DAY).length;
          return (
            <li key={p.id}>
              <Link to={`/doctor/patients/${p.id}`} className="ui-card flex flex-wrap items-center justify-between gap-3 p-4 no-underline">
                <span>
                  <span className="block text-sm font-semibold text-ink">{p.name}</span>
                  <span className="block text-xs text-ink-muted">Age {p.age} · Last seizure: {last ? fmtDate(last.date) : "none recorded"}</span>
                </span>
                <span className="badge-brand">{recent} in the last 30 days</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}