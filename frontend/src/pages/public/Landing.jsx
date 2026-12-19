import { Link } from "react-router-dom";
import { Pencil, LineChart, FileText, Share2, Video, Shield, Pill, Users, WifiOff, Stethoscope } from "lucide-react";
import { APP_TAGLINE } from "../../config/app";

const FLOW = [
  { icon: Pencil, title: "Record", text: "Log seizures in a calm, step-by-step form." },
  { icon: LineChart, title: "Track", text: "Follow medication and patterns over time." },
  { icon: FileText, title: "Review", text: "Check structured summaries before a visit." },
  { icon: Share2, title: "Share", text: "Send clinical reports to your doctor." },
  { icon: Video, title: "Consult", text: "Book and attend consultations online." },
];
const FEATURES = [
  { icon: Pencil, title: "Seizure tracking", text: "Type, duration, possible triggers and recovery." },
  { icon: Pill, title: "Medication", text: "Daily doses, reminders and adherence history." },
  { icon: Stethoscope, title: "Clinician reports", text: "PDF summaries and secure expiring links." },
  { icon: WifiOff, title: "Works offline", text: "Entries are saved on the device and sync later." },
  { icon: Users, title: "Caregiver support", text: "Manage dependants with their consent." },
  { icon: Shield, title: "Seizure-safe design", text: "No flashing elements, calm colours, clear contrast." },
];

export default function Landing() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 md:grid-cols-2">
        <div>
          <p className="m-0 text-xs font-medium uppercase tracking-wide text-brand-700">{APP_TAGLINE}</p>
          <h1 className="mb-0 mt-2 text-3xl font-semibold leading-tight md:text-4xl">Better seizure records. Better conversations with your doctor.</h1>
          <p className="mt-4 text-ink-muted">Track seizures, manage medication, prepare clinical reports and stay connected with your care team. For patients, caregivers and doctors.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary">Get Started</Link>
            <Link to="/features" className="btn-secondary">See features</Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-solid border-line shadow-card">
          <img
            src="/hero.jpg"
            alt="A doctor discussing a patient's records during a consultation"
            className="block h-auto w-full object-cover"
          />
        </div>
      </section>

      <section className="border-0 border-y border-solid border-line bg-white py-12">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="m-0 text-xl font-semibold">From seizure recording to clinical discussion</h2>
          <ol className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
            {FLOW.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="ui-card p-4">
                <span className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-brand-100 text-brand-700"><Icon size={16} /></span>
                <p className="m-0 text-sm font-medium">{i + 1}. {title}</p>
                <p className="mb-0 mt-1 text-xs text-ink-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="m-0 text-xl font-semibold">Designed around everyday epilepsy care</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="ui-card">
              <Icon size={18} className="text-brand-600" />
              <h3 className="mb-0 mt-3 text-sm font-semibold">{title}</h3>
              <p className="mb-0 mt-1 text-sm text-ink-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="ui-card bg-brand-50 text-center">
          <h2 className="m-0 text-xl font-semibold">Keep better records. Make every consultation more useful.</h2>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/register" className="btn-primary">Get Started</Link>
            <Link to="/support" className="btn-secondary">Epilepsy first aid</Link>
          </div>
        </div>
      </section>
    </>
  );
}