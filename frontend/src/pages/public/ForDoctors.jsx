import { Link } from "react-router-dom";
import { FileText, History, Pill, MessageSquare, Calendar, Video } from "lucide-react";

const ITEMS = [
  { icon: FileText, title: "Structured Reports", text: "Receive standardised monthly summaries with seizure counts, durations, trigger observations and adherence percentages." },
  { icon: History, title: "Patient History", text: "Inspect chronological seizure timelines, recovery notes and caregiver-logged entries in one view." },
  { icon: Pill, title: "Medication Adherence", text: "Monitor 30-day dose completion, late doses and missed medication patterns alongside seizure data." },
  { icon: MessageSquare, title: "Secure Communication", text: "Respond to patient reports with clinical notes and recommendations in a structured thread." },
  { icon: Calendar, title: "Appointment Scheduling", text: "Configure weekly availability slots and consultation durations, and review upcoming follow-ups." },
  { icon: Video, title: "Video Consultation", text: "Conduct remote consultations with the patient's latest report and a consultation note editor side by side." },
];

export default function ForDoctors() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-10">
      <section className="ui-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-xl font-semibold">For Doctors</h1>
          <p className="mb-0 mt-1 text-sm text-ink-muted">Review clearer patient-entered seizure records before and between consultations.</p>
        </div>
        <Link to="/login" className="btn-primary">Doctor Log in</Link>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="ui-card"><Icon size={18} className="text-brand-600" />
            <h2 className="mb-0 mt-3 text-sm font-semibold">{title}</h2><p className="mb-0 mt-1 text-sm text-ink-muted">{text}</p></div>
        ))}
      </div>
    </div>
  );
}