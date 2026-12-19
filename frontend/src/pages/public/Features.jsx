import { Link } from "react-router-dom";
import { Pencil, Pill, LineChart, FileText, MessageSquare, Calendar, CreditCard, Video, ShieldPlus } from "lucide-react";

const FEATURES = [
  { icon: Pencil, title: "Seizure Tracking", text: "Record seizure type, duration, possible triggers and recovery in a calm step-by-step form." },
  { icon: Pill, title: "Medication Management", text: "Track daily doses, reminders and 30-day adherence history." },
  { icon: LineChart, title: "Patterns & Insights", text: "Review cautious, data-grounded observations without diagnostic overclaiming." },
  { icon: FileText, title: "Clinical Reporting", text: "Generate clear PDF summaries and share via secure expiring links." },
  { icon: MessageSquare, title: "Doctor Communication", text: "Exchange clear clinical messages and attach reports directly with your care team." },
  { icon: Calendar, title: "Appointment Booking", text: "Find available neurologists, pick slots and attach your latest report." },
  { icon: CreditCard, title: "Secure Payment", text: "Transparent consultation fees with integrated Khalti sandbox checkout." },
  { icon: Video, title: "Video Consultation", text: "Pre-call device check and a focused telehealth room with a patient summary sidebar." },
  { icon: ShieldPlus, title: "Awareness & First Aid", text: "Accessible seizure first aid steps and evidence-based epilepsy resources." },
];
const FLOW = ["Record", "Review", "Report", "Consult"];

export default function Features() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
      <div>
        <h1 className="m-0 text-2xl font-semibold">One connected seizure-care workflow</h1>
        <p className="mb-0 mt-1 text-sm text-ink-muted">Every tool is designed to make daily tracking calmer and clinical appointments more productive.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="ui-card"><Icon size={18} className="text-brand-600" />
            <h2 className="mb-0 mt-3 text-sm font-semibold">{title}</h2><p className="mb-0 mt-1 text-sm text-ink-muted">{text}</p></div>
        ))}
      </div>
      <div className="ui-card flex flex-wrap items-center justify-center gap-3 bg-brand-50 text-sm">
        {FLOW.map((s, i) => (
          <span key={s} className="flex items-center gap-3">
            <span className={`rounded-lg border border-solid px-3 py-1.5 ${i === FLOW.length - 1 ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-white"}`}>{s}</span>
            {i < FLOW.length - 1 && <span className="text-ink-muted">&rarr;</span>}
          </span>
        ))}
      </div>
      <div className="text-center"><Link to="/login" className="btn-primary">Get Started</Link></div>
    </div>
  );
}