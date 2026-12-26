import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { usePatientData } from "../hooks/usePatientData";
import { updateProfile } from "../api/users";
import { readJson, writeJson } from "../utils/localStore";

const ROLE_LABELS = { patient: "Patient", caregiver: "Caregiver", doctor: "Doctor", admin: "Administrator" };
const dob = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Not set");

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const { patients } = usePatientData();
  const isCarer = user?.role === "patient" || user?.role === "caregiver";
  const contactKey = `epibridge:contact:${user?.id || user?.email || "me"}`;

  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [contact, setContact] = useState(() => readJson(contactKey, { name: "", phone: "", relationship: "" }));
  const [contactSaved, setContactSaved] = useState(false);

  useEffect(() => { setName(user?.name || ""); }, [user?.name]);

  async function saveAccount(e) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const data = await updateProfile({ name: name.trim() });
      const updated = data.user || data;
      if (typeof setUser === "function") setUser((u) => ({ ...u, name: updated.name || name.trim() }));
      setMsg({ ok: true, text: "Profile updated." });
    } catch (err) {
      setMsg({ ok: false, text: err.response?.data?.message || "Could not update your profile." });
    } finally {
      setSaving(false);
    }
  }

  function saveContact(e) {
    e.preventDefault();
    writeJson(contactKey, contact);
    setContactSaved(true);
    setTimeout(() => setContactSaved(false), 2500);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Profile" subtitle="Your account and emergency details." />

      <form onSubmit={saveAccount} className="ui-card space-y-4">
        <h2 className="m-0 text-base font-semibold">Account</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="pname">Full name</label>
            <input id="pname" className="input" required value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="label" htmlFor="pemail">Email</label>
            <input id="pemail" className="input" value={user?.email || ""} disabled /></div>
          <div><label className="label" htmlFor="prole">Role</label>
            <input id="prole" className="input" value={ROLE_LABELS[user?.role] || user?.role || ""} disabled /></div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={saving || !name.trim() || name.trim() === user?.name}>{saving ? "Saving..." : "Save changes"}</button>
          {msg && <p role="status" className={`m-0 text-sm ${msg.ok ? "text-success-600" : "text-danger-600"}`}>{msg.text}</p>}
        </div>
      </form>

      {isCarer && (
        <section className="ui-card">
          <h2 className="m-0 text-base font-semibold">Profiles you manage</h2>
          {patients.length === 0 ? <p className="mb-0 mt-2 text-sm text-ink-muted">No profiles yet. Add one from the Home page.</p> : (
            <ul className="m-0 mt-3 list-none divide-y divide-line p-0">
              {patients.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium">{p.name}</span><span className="text-xs text-ink-muted">Date of birth: {dob(p.dateOfBirth)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mb-0 mt-3 text-sm"><Link to="/app/care" className="font-medium text-brand-700">Manage the Care Circle</Link></p>
        </section>
      )}

      {isCarer && (
        <form onSubmit={saveContact} className="ui-card space-y-4">
          <div>
            <h2 className="m-0 text-base font-semibold">Emergency contact</h2>
            <p className="mb-0 mt-1 text-xs text-ink-muted">Saved on this device only.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="label" htmlFor="cname">Name</label>
              <input id="cname" className="input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="cphone">Phone</label>
              <input id="cphone" type="tel" className="input" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
            <div><label className="label" htmlFor="crel">Relationship</label>
              <input id="crel" className="input" value={contact.relationship} onChange={(e) => setContact({ ...contact, relationship: e.target.value })} /></div>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-secondary">Save contact</button>
            {contactSaved && <p role="status" className="m-0 text-sm text-success-600">Saved.</p>}
          </div>
        </form>
      )}

      <section className="ui-card space-y-3">
        <h2 className="m-0 text-base font-semibold">Security</h2>
        <p className="m-0 text-sm text-ink-muted">To change your password, request a code by email and set a new one.</p>
        <div className="flex flex-wrap gap-2">
          <Link to="/forgot-password" className="btn-secondary">Change password</Link>
          <button type="button" className="btn-secondary" onClick={logout}><LogOut size={15} /> Log out</button>
        </div>
      </section>
    </div>
  );
}