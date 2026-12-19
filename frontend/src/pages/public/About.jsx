import { FileText, MessageSquare, ShieldCheck } from "lucide-react";
import { APP_NAME } from "../../config/app";

const PILLARS = [
  { icon: FileText, title: "Better Records", text: "Structured seizure logs, medication adherence tracking and recovery notes replace scattered paper diaries." },
  { icon: MessageSquare, title: "Better Communication", text: "Clinician-ready summaries help neurologists review timelines and patterns before consultations begin." },
  { icon: ShieldCheck, title: "Safer Digital Experience", text: "Calm colours, no flashing elements, high contrast and clear accessibility controls built for photosensitivity safety." },
];
const WHO = [
  { title: "Patients", text: "Log seizures in under a minute, stay on top of daily doses, and share monthly reports with your neurologist." },
  { title: "Caregivers", text: "Manage dependent profiles, time active seizures calmly with first aid guidance, and coordinate appointments." },
  { title: "Doctors", text: "Review structured clinical reports, patient adherence histories, and conduct secure video consultations." },
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-5 py-10">
      <div>
        <h1 className="m-0 text-2xl font-semibold">About</h1>
        <p className="mb-0 mt-1 max-w-2xl text-sm text-ink-muted">{APP_NAME} is designed to improve the quality of information shared between people living with epilepsy, caregivers and clinicians.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="ui-card"><Icon size={18} className="text-brand-600" />
            <h2 className="mb-0 mt-3 text-sm font-semibold">{title}</h2><p className="mb-0 mt-1 text-sm text-ink-muted">{text}</p></div>
        ))}
      </div>
      <section>
        <h2 className="m-0 mb-3 text-lg font-semibold">Who it is for</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {WHO.map((w) => <div key={w.title} className="ui-card"><h3 className="m-0 text-sm font-semibold">{w.title}</h3><p className="mb-0 mt-1 text-sm text-ink-muted">{w.text}</p></div>)}
        </div>
      </section>
    </div>
  );
}