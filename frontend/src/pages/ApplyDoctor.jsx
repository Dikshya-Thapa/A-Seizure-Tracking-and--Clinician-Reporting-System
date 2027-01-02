import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import Message from "../components/Message";
import { getMyApplication, submitApplication } from "../api/doctorApplications";
import { fmtDateTime } from "../utils/format";

const FILES = [
  ["registration", "Registration certificate", "Your medical council registration certificate"],
  ["degree", "Degree certificate", "MBBS or your specialty certificate"],
  ["id", "Government ID", "Citizenship, passport or driving licence"],
];

export default function ApplyDoctor() {
  const [app, setApp] = useState(undefined); // undefined = loading, null = none
  const [f, setF] = useState({ registrationNo: "", specialty: "", clinic: "", phone: "" });
  const [files, setFiles] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const load = () => getMyApplication().then(setApp).catch(() => setApp(null));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ready = Object.values(f).every((v) => v.trim()) && FILES.every(([k]) => files[k]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const body = new FormData();
      Object.entries(f).forEach(([k, v]) => body.append(k, v.trim()));
      FILES.forEach(([k]) => body.append(k, files[k]));
      await submitApplication(body);
      await load();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not submit. Check your connection." });
    } finally {
      setBusy(false);
    }
  }

  if (app === undefined) return <p className="text-sm text-ink-muted">Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader title="Apply as a doctor" subtitle="An administrator checks your documents before you get access to the doctor portal." />

      {app?.status === "pending" && (
        <div className="ui-card space-y-1">
          <span className="badge-brand">Under review</span>
          <p className="m-0 text-sm">Submitted {fmtDateTime(app.submittedAt)}. We will email you when the review is done.</p>
        </div>
      )}

      {app?.status === "approved" && (
        <div className="ui-card space-y-1">
          <span className="badge-success">Approved</span>
          <p className="m-0 text-sm">Log out and log in again to open the doctor portal.</p>
        </div>
      )}

      {(!app || app.status === "rejected") && (
        <form onSubmit={submit} className="ui-card space-y-4">
          {app?.status === "rejected" && (
            <Message type="error">Your last application was not approved. Reason: {app.reason}. You can apply again.</Message>
          )}
          <div><label className="label" htmlFor="registrationNo">Registration number</label>
            <input id="registrationNo" className="input" required maxLength={30} value={f.registrationNo} onChange={set("registrationNo")} /></div>
          <div><label className="label" htmlFor="specialty">Specialty</label>
            <input id="specialty" className="input" required maxLength={100} value={f.specialty} onChange={set("specialty")} /></div>
          <div><label className="label" htmlFor="clinic">Clinic or hospital</label>
            <input id="clinic" className="input" required maxLength={150} value={f.clinic} onChange={set("clinic")} /></div>
          <div><label className="label" htmlFor="phone">Phone number</label>
            <input id="phone" type="tel" className="input" required maxLength={30} value={f.phone} onChange={set("phone")} /></div>

          {FILES.map(([key, title, hint]) => (
            <div key={key}>
              <label className="label" htmlFor={`f-${key}`}>{title}</label>
              <input id={`f-${key}`} type="file" className="input" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(e) => setFiles({ ...files, [key]: e.target.files[0] })} />
              <p className="hint">{hint}. PDF, JPG or PNG, up to 5 MB.</p>
            </div>
          ))}

          <p className="m-0 text-xs text-ink-muted">Your documents are stored privately and only administrators can open them.</p>
          {message && <Message type={message.type}>{message.text}</Message>}
          <button type="submit" className="btn-primary" disabled={!ready || busy}>{busy ? "Submitting..." : "Submit application"}</button>
        </form>
      )}
    </div>
  );
}