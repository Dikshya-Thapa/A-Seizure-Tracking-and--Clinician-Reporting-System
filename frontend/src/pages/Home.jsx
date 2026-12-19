import { Link } from "react-router-dom";
import { Mic, Pill, AlertTriangle, CheckCircle2, Users } from "lucide-react";
import CreatePatientForm from "../components/CreatePatientForm";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { usePatientData, formatDuration } from "../hooks/usePatientData";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const fmtDate = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export default function Home() {
  const { name, role } = useCurrentUser();
  const { loading, error, patients, patient, seizures, invitations } = usePatientData();
  const isCaregiver = role === "caregiver";

  const thisWeek = seizures.filter((s) => s.date && Date.now() - new Date(s.date).getTime() < WEEK_MS).length;
  const recent = [...seizures].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="m-0 text-xl font-semibold">Hello, {name.split(" ")[0]}</h1>
        <p className="mb-0 mt-1 text-sm text-ink-muted">
          {patient
            ? isCaregiver ? `You are caring for ${patient.name}.` : `Overview for ${patient.name}.`
            : "Here is your health overview."}
        </p>
      </div>
      {invitations.length > 0 && (
        <Link to="/app/care" className="ui-card flex items-center gap-3 border-brand-200 bg-brand-50 text-sm text-brand-700 no-underline">
          <Users size={16} /> You have {invitations.length} pending {invitations.length === 1 ? "invitation" : "invitations"}. Review {invitations.length === 1 ? "it" : "them"}
        </Link>
      )}

      {!loading && !error && patients.length === 0 && (
        <section className="ui-card">
          <h2 className="m-0 text-base font-semibold">{isCaregiver ? "Add the person you care for" : "Set up your profile"}</h2>
          <p className="mb-4 mt-1 text-sm text-ink-muted">
            {isCaregiver
              ? "Seizures are recorded against a person's profile. Add them here, or accept an invitation if they already have one."
              : "Create your profile to start recording seizures."}
          </p>
          <CreatePatientForm defaultForSelf={!isCaregiver} defaultName={isCaregiver ? "" : name} />
        </section>
      )}

      {error && <p role="alert" className="ui-card border-danger-100 bg-danger-50 text-sm text-danger-600">{error}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <section className="ui-card md:col-span-2">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-100 text-brand-700"><Mic size={18} /></span>
            <div>
              <h2 className="m-0 text-base font-medium">Record a Seizure</h2>
              <p className="m-0 text-sm text-ink-muted">Quickly record what happened during a seizure.</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-4">
            {patient
              ? <Link to="/app/record" className="btn-primary">{isCaregiver ? `Record for ${patient.name.split(" ")[0]}` : "Start Recording"}</Link>
              : <span className="text-sm text-ink-muted">Add a profile to start recording.</span>}
            <Link to="/app/history" className="text-sm text-brand-700">View all history</Link>
          </div>
        </section>
        <section className="ui-card border-danger-100 bg-danger-50">
          <h2 className="m-0 flex items-center gap-2 text-base font-medium text-danger-600"><AlertTriangle size={16} /> Emergency</h2>
          <p className="mb-0 mt-1 text-sm text-ink-muted">If a seizure is in progress, open Emergency Mode.</p>
          <Link to="/app/emergency" className="btn-danger mt-3 w-full">Open Emergency Mode</Link>
        </section>
      </div>

      <section className="ui-card">
        <h2 className="m-0 mb-3 text-sm font-medium">Weekly Summary</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Seizures this week" value={loading ? "..." : thisWeek} />
          <Stat label="Total recorded" value={loading ? "..." : seizures.length} />
          <Stat label="Medication adherence" value="Coming soon" />
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="ui-card">
          <h2 className="m-0 mb-3 flex items-center gap-2 text-sm font-medium"><Pill size={15} /> Today's Medication</h2>
          <p className="m-0 text-sm text-ink-muted">Medication tracking will appear here once the module is connected.</p>
        </section>
        <section className="ui-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="m-0 text-sm font-medium">Recent Activity</h2>
            <Link to="/app/history" className="text-xs text-brand-700">View all</Link>
          </div>
          {recent.length === 0 ? (
            <p className="m-0 text-sm text-ink-muted">{loading ? "Loading..." : "No seizures recorded yet."}</p>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {recent.map((s) => (
                <li key={s.id} className="flex gap-3">
                  <CheckCircle2 size={16} className="mt-0.5 text-brand-600" />
                  <div>
                    <p className="m-0 text-sm">{s.type} seizure recorded</p>
                    <p className="m-0 text-xs text-ink-muted">{s.date ? fmtDate(s.date) : ""} · {formatDuration(s.durationSeconds)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg bg-surface p-3">
      <p className="m-0 text-xs text-ink-muted">{label}</p>
      <p className="m-0 mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}