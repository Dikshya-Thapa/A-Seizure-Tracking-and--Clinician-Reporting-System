import { useState } from "react";
import { BadgeCheck, FileText } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import Message from "../../components/Message";
import { useLoad } from "../../hooks/useLoad";
import { getApplications, reviewApplication, openDocument } from "../../api/admin";
import { fmtDateTime } from "../../utils/format";

const DOC_LABELS = { registration: "Registration certificate", degree: "Degree certificate", id: "Government ID" };
const CHECKS = [
  ["registryChecked", "The registration number matches the medical council register"],
  ["certificateMatches", "The certificate shows the same name and registration number"],
  ["idMatches", "The ID shows the same name as the application"],
  ["degreeValid", "The degree certificate looks valid"],
];

function Application({ a, onDone }) {
  const [checks, setChecks] = useState({});
  const [note, setNote] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const allChecked = CHECKS.every(([k]) => checks[k]);
  const fail = (err, fallback) => setError(err.response?.data?.message || fallback);

  const view = async (kind) => {
    setError("");
    try { await openDocument(a.id, kind); } catch (err) { fail(err, "Could not open the document."); }
  };
  const approve = async () => {
    setBusy(true); setError("");
    try { await reviewApplication(a.id, "approved", { checks, note: note.trim() }); onDone(); }
    catch (err) { fail(err, "Could not approve."); setBusy(false); }
  };
  const reject = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await reviewApplication(a.id, "rejected", { reason: reason.trim() }); onDone(); }
    catch (err) { fail(err, "Could not reject."); setBusy(false); }
  };

  return (
    <li className="ui-card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="m-0 text-base font-semibold">{a.name}</p>
          <p className="m-0 text-sm text-ink-muted">{a.email}</p>
        </div>
        <span className="text-xs text-ink-muted">Submitted {fmtDateTime(a.submittedAt)}</span>
      </div>
      <dl className="m-0 grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-ink-muted">Registration number</dt><dd className="m-0 font-medium">{a.registrationNo}</dd></div>
        <div><dt className="text-xs text-ink-muted">Specialty</dt><dd className="m-0 font-medium">{a.specialty}</dd></div>
        <div><dt className="text-xs text-ink-muted">Clinic or hospital</dt><dd className="m-0 font-medium">{a.clinic}</dd></div>
        <div><dt className="text-xs text-ink-muted">Phone</dt><dd className="m-0 font-medium">{a.phone}</dd></div>
      </dl>

      <div className="flex flex-wrap gap-2">
        {a.documents.map((d) => (
          <button key={d.kind} type="button" className="btn-secondary" onClick={() => view(d.kind)}>
            <FileText size={14} /> {DOC_LABELS[d.kind]}
          </button>
        ))}
      </div>

      {error && <Message type="error">{error}</Message>}

      {a.status === "pending" ? (
        <>
          <fieldset className="m-0 space-y-2 border-0 p-0">
            <legend className="mb-1 p-0 text-sm font-medium">Check before approving</legend>
            {CHECKS.map(([key, text]) => (
              <label key={key} className="m-0 flex items-start gap-2 text-sm font-normal">
                <input type="checkbox" className="mt-1" checked={Boolean(checks[key])}
                  onChange={(e) => setChecks({ ...checks, [key]: e.target.checked })} />
                {text}
              </label>
            ))}
          </fieldset>
          <div>
            <label className="label" htmlFor={`n-${a.id}`}>Note (optional)</label>
            <textarea id={`n-${a.id}`} className="input min-h-[4rem]" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {!rejecting ? (
            <div className="flex gap-2">
              <button className="btn-primary" disabled={!allChecked || busy} onClick={approve}><BadgeCheck size={15} /> Approve</button>
              <button className="btn-secondary" onClick={() => setRejecting(true)}>Reject</button>
            </div>
          ) : (
            <form onSubmit={reject} className="space-y-2">
              <label className="label" htmlFor={`r-${a.id}`}>Reason for rejection</label>
              <textarea id={`r-${a.id}`} className="input min-h-[5rem]" required maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
              <div className="flex gap-2">
                <button className="btn-danger" disabled={!reason.trim() || busy}>Reject application</button>
                <button type="button" className="btn-secondary" onClick={() => setRejecting(false)}>Cancel</button>
              </div>
            </form>
          )}
        </>
      ) : (
        <p className="m-0 text-sm">
          <span className={a.status === "approved" ? "badge-success" : "badge-danger"}>{a.status === "approved" ? "Approved" : "Rejected"}</span>
          <span className="ml-2 text-xs text-ink-muted">
            {fmtDateTime(a.reviewedAt)}{a.reason && ` · ${a.reason}`}{a.reviewNote && ` · Note: ${a.reviewNote}`}
          </span>
        </p>
      )}
    </li>
  );
}

export default function DoctorVerification() {
  const [apps, reload] = useLoad(getApplications);
  const [tab, setTab] = useState("pending");
  const list = (apps || []).filter((a) => (tab === "pending" ? a.status === "pending" : a.status !== "pending"))
    .sort((a, b) => (tab === "pending" ? a.submittedAt.localeCompare(b.submittedAt) : String(b.reviewedAt).localeCompare(String(a.reviewedAt))));
  const pendingCount = (apps || []).filter((a) => a.status === "pending").length;
  const tabCls = (t) => `rounded-md px-3 py-1.5 text-sm ${tab === t ? "bg-white font-medium text-brand-700 shadow-card" : "text-ink-muted"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Doctor verification" subtitle="Doctors cannot use the doctor portal until an administrator verifies their documents." />
      <div className="flex w-fit gap-1 rounded-lg bg-brand-50 p-1" role="tablist" aria-label="Applications">
        <button role="tab" aria-selected={tab === "pending"} className={`border-0 bg-transparent ${tabCls("pending")}`} onClick={() => setTab("pending")}>Pending ({pendingCount})</button>
        <button role="tab" aria-selected={tab === "reviewed"} className={`border-0 bg-transparent ${tabCls("reviewed")}`} onClick={() => setTab("reviewed")}>Reviewed</button>
      </div>
      {apps && list.length === 0 && <p className="ui-card text-center text-sm text-ink-muted">{tab === "pending" ? "No applications are waiting." : "No reviewed applications yet."}</p>}
      <ul className="m-0 list-none space-y-3 p-0">{list.map((a) => <Application key={a.id} a={a} onDone={reload} />)}</ul>
    </div>
  );
}