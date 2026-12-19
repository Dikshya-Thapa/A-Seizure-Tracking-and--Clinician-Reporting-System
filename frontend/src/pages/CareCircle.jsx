import { useState } from "react";
import { UserPlus, Check, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import CreatePatientForm from "../components/CreatePatientForm";
import { acceptInvitation, declineInvitation, invitePatientAccess } from "../api/patients";
import { usePatientData } from "../hooks/usePatientData";
import { useCurrentUser } from "../hooks/useCurrentUser";

function InviteForm({ patientId }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await invitePatientAccess(patientId, email.trim());
      setMsg({ ok: true, text: "Invitation sent. They can accept it after logging in." });
      setEmail("");
    } catch (err) {
      setMsg({ ok: false, text: err.response?.data?.message || "Could not send the invitation." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={send} className="mt-3 flex flex-wrap items-end gap-2">
      <div className="min-w-[14rem] flex-1">
        <label className="label" htmlFor={`inv-${patientId}`}>Invite a caregiver or family member by email</label>
        <input id={`inv-${patientId}`} type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <button className="btn-secondary" disabled={busy || !email.trim()}><UserPlus size={15} /> {busy ? "Sending..." : "Invite"}</button>
      {msg && <p role="status" className={`m-0 basis-full text-sm ${msg.ok ? "text-success-600" : "text-danger-600"}`}>{msg.text}</p>}
    </form>
  );
}

export default function CareCircle() {
  const { role } = useCurrentUser();
  const { loading, patients, patient, invitations, reload, selectPatient } = usePatientData();
  const [error, setError] = useState("");

  async function respond(id, accept) {
    setError("");
    try {
      await (accept ? acceptInvitation(id) : declineInvitation(id));
      await reload();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the invitation.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Care Circle" subtitle="Manage who you track seizures for, and who can see this information." />

      {invitations.length > 0 && (
        <section className="ui-card border-brand-200 bg-brand-50">
          <h2 className="m-0 mb-3 text-sm font-semibold">Invitations</h2>
          <ul className="m-0 list-none space-y-3 p-0">
            {invitations.map((inv) => (
              <li key={inv._id} className="flex flex-wrap items-center justify-between gap-3">
                <p className="m-0 text-sm">
                  <strong>{inv.invitedBy?.name || inv.invitedBy?.email || "Someone"}</strong> invited you to help with <strong>{inv.patient?.name}</strong>.
                </p>
                <div className="flex gap-2">
                  <button className="btn-primary px-3 py-1.5 text-xs" onClick={() => respond(inv._id, true)}><Check size={14} /> Accept</button>
                  <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => respond(inv._id, false)}><X size={14} /> Decline</button>
                </div>
              </li>
            ))}
          </ul>
          {error && <p role="alert" className="mb-0 mt-3 text-sm text-danger-600">{error}</p>}
        </section>
      )}

      <section className="ui-card">
        <h2 className="m-0 mb-3 text-sm font-semibold">{role === "caregiver" ? "People you care for" : "Profiles you can access"}</h2>
        {loading && <p className="m-0 text-sm text-ink-muted">Loading...</p>}
        {!loading && patients.length === 0 && <p className="m-0 text-sm text-ink-muted">No profiles yet. Create one below.</p>}
        <ul className="m-0 list-none space-y-4 p-0">
          {patients.map((p) => (
            <li key={p._id} className="rounded-lg border border-solid border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="m-0 text-sm font-medium">{p.name}{p.user ? <span className="badge-brand ml-2">Own account</span> : null}</p>
                {patient?._id === p._id
                  ? <span className="text-xs font-medium text-brand-700">Currently selected</span>
                  : <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => selectPatient(p._id)}>Switch to this person</button>}
              </div>
              <InviteForm patientId={p._id} />
            </li>
          ))}
        </ul>
      </section>

      <section className="ui-card">
        <h2 className="m-0 mb-1 text-sm font-semibold">Add a profile</h2>
        <p className="mb-4 mt-0 text-sm text-ink-muted">
          {role === "caregiver" ? "Add the person you support, such as a child or family member." : "Add a profile for yourself or for someone you care for."}
        </p>
        <CreatePatientForm defaultForSelf={role !== "caregiver"} />
      </section>
    </div>
  );
}