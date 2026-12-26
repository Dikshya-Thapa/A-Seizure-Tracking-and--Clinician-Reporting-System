import { useEffect, useState } from "react";
import { BadgeCheck, LogOut } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { getDoctorProfile, saveDoctorProfile } from "../../api/doctor";

export default function DoctorProfile() {
  const { user, logout } = useAuth();
  const [p, setP] = useState(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { getDoctorProfile().then(setP); }, []);
  if (!p) return <p className="text-sm text-ink-muted">Loading...</p>;

  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    await saveDoctorProfile(p);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Profile" subtitle="Details patients see when they book you." />
      <section className="ui-card flex flex-wrap items-center justify-between gap-3">
        <div><p className="m-0 text-base font-semibold">{user?.name}</p><p className="m-0 text-sm text-ink-muted">{user?.email}</p></div>
        <span className="badge-success inline-flex items-center gap-1"><BadgeCheck size={14} /> Verified by an administrator</span>
      </section>

      <form onSubmit={save} className="ui-card space-y-4">
        <h2 className="m-0 text-base font-semibold">Professional details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="spec">Specialty</label><input id="spec" className="input" value={p.specialty} onChange={set("specialty")} /></div>
          <div><label className="label" htmlFor="reg">Registration number</label><input id="reg" className="input" value={p.registrationNo} onChange={set("registrationNo")} /></div>
          <div><label className="label" htmlFor="clinic">Clinic or hospital</label><input id="clinic" className="input" value={p.clinic} onChange={set("clinic")} /></div>
          <div><label className="label" htmlFor="fee">Consultation fee (NPR)</label><input id="fee" type="number" min="0" className="input" value={p.fee} onChange={set("fee")} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="bio">About you</label><textarea id="bio" className="input min-h-[6rem]" value={p.bio} onChange={set("bio")} /></div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-primary">Save changes</button>
          {saved && <p role="status" className="m-0 text-sm text-success-600">Saved on this device.</p>}
        </div>
      </form>

      <section className="ui-card">
        <button type="button" className="btn-secondary" onClick={logout}><LogOut size={15} /> Log out</button>
      </section>
    </div>
  );
}