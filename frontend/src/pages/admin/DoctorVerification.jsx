import { useState } from "react";
import { BadgeCheck, FileText } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getApplications, reviewApplication } from "../../api/admin";
import { fmtDateTime } from "../../utils/format";

function Application({ a, onDone }) {
  const [checked, setChecked] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const approve = async () => { await reviewApplication(a.id, "approved"); onDone(); };
  const reject = async (e) => { e.preventDefault(); await reviewApplication(a.id, "rejected", reason.trim()); onDone(); };

  return (
    <li className="ui-card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="m-0 text-base font-semibold">{a.name}</p>
          <p className="m-0 text-sm text-ink-muted">{a.email}</p>
        </div>
        <span className="text-xs text-ink-muted">Submitted {fmtDateTime(a.submittedAt)}</span>
      </div>
      <dl className="m-0 grid gap-2 text-sm sm:grid-cols-3">
        <div><dt className="text-xs text-ink-muted">Registration number</dt><dd className="m-0 font-medium">{a.registrationNo}</dd></div>
        <div><dt className="text-xs text-ink-muted">Specialty</dt><dd className="m-0 font-medium">{a.specialty}</dd></div>
        <div><dt className="text-xs text-ink-muted">Clinic or hospital</dt><dd className="m-0 font-medium">{a.clinic}</dd></div>
      </dl>
      <p className="m-0 flex items-center gap-2 text-xs text-ink-muted"><FileText size={14} /> Registration certificate attached (preview is not available in the demo).</p>

      {a.status === "pending" ? (
        <>
          <label className="m-0 flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            I checked the registration number and certificate with the medical council.
          </label>
          {!rejecting ? (
            <div className="flex gap-2">
              <button className="btn-primary" disabled={!checked} onClick={approve}><BadgeCheck size={15} /> Approve</button>
              <button className="btn-secondary" onClick={() => setRejecting(true)}>Reject</button>
            </div>
          ) : (
            <form onSubmit={reject} className="space-y-2">
              <label className="label" htmlFor={`r-${a.id}`}>Reason for rejection</label>
              <textarea id={`r-${a.id}`} className="input min-h-[5rem]" required value={reason} onChange={(e) => setReason(e.target.value)} />
              <div className="flex gap-2">
                <button className="btn-danger" disabled={!reason.trim()}>Reject application</button>
                <button type="button" className="btn-secondary" onClick={() => setRejecting(false)}>Cancel</button>
              </div>
            </form>
          )}
        </>
      ) : (
        <p className="m-0 text-sm">
          <span className={a.status === "approved" ? "badge-success" : "badge-danger"}>{a.status === "approved" ? "Approved" : "Rejected"}</span>
          <span className="ml-2 text-xs text-ink-muted">{fmtDateTime(a.reviewedAt)}{a.reason && ` · ${a.reason}`}</span>
        </p>
      )}
    </li>
  );
}

export default function DoctorVerification() {
  const [apps, reload] = useLoad(getApplications);
  const [tab, setTab] = useState("pending");
  const list = (apps || []).filter((a) => (tab === "pending" ? a.status === "pending" : a.status !== "pending"))
    .sort((a, b) => (tab === "pending" ? a.submittedAt.localeCompare(b.submittedAt) : b.reviewedAt.localeCompare(a.reviewedAt)));
  const pendingCount = (apps || []).filter((a) => a.status === "pending").length;
  const tabCls = (t) => `rounded-md px-3 py-1.5 text-sm ${tab === t ? "bg-white font-medium text-brand-700 shadow-card" : "text-ink-muted"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Doctor verification" subtitle="Doctors cannot use the doctor portal until an administrator verifies them." />
      <DemoNotice onChange={reload} />
      <div className="flex w-fit gap-1 rounded-lg bg-brand-50 p-1" role="tablist" aria-label="Applications">
        <button role="tab" aria-selected={tab === "pending"} className={`border-0 bg-transparent ${tabCls("pending")}`} onClick={() => setTab("pending")}>Pending ({pendingCount})</button>
        <button role="tab" aria-selected={tab === "reviewed"} className={`border-0 bg-transparent ${tabCls("reviewed")}`} onClick={() => setTab("reviewed")}>Reviewed</button>
      </div>
      {apps && list.length === 0 && <p className="ui-card text-center text-sm text-ink-muted">{tab === "pending" ? "No applications are waiting." : "No reviewed applications yet."}</p>}
      <ul className="m-0 list-none space-y-3 p-0">{list.map((a) => <Application key={a.id} a={a} onDone={reload} />)}</ul>
    </div>
  );
}