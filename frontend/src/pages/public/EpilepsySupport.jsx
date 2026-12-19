import { Link } from "react-router-dom";
import { ShieldPlus, Siren, Brain, BarChart3, Check, X } from "lucide-react";

const CARDS = [
  { icon: ShieldPlus, title: "Seizure First Aid", text: "What to do if someone is having a seizure.", to: "/first-aid", cta: "View First Aid" },
  { icon: Siren, title: "When to Seek Emergency Help", text: "Understand when urgent medical support may be needed.", to: "/first-aid", cta: "Learn More" },
  { icon: Brain, title: "Understanding Seizures", text: "Learn about seizure types and common terms.", to: "/about", cta: "Read Guide" },
  { icon: BarChart3, title: "Common Epilepsy Myths", text: "Clear, simple information about common misconceptions.", to: "/about", cta: "Explore" },
];
const DO = ["Stay calm.", "Move dangerous objects away.", "Cushion the person's head.", "Turn them gently onto their side when possible.", "Time the seizure."];
const DONT = ["Do not restrain them.", "Do not place anything in their mouth."];

export default function EpilepsySupport() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-10">
      <div>
        <h1 className="m-0 text-2xl font-semibold">Epilepsy Support & Information</h1>
        <p className="mb-0 mt-1 text-sm text-ink-muted">Access seizure first aid and general epilepsy information without creating an account.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map(({ icon: Icon, title, text, to, cta }) => (
          <div key={title} className="ui-card flex flex-col">
            <Icon size={18} className="text-brand-600" />
            <h2 className="mb-0 mt-2 text-sm font-semibold">{title}</h2>
            <p className="mb-0 mt-1 flex-1 text-xs text-ink-muted">{text}</p>
            <Link to={to} className="btn-soft mt-3 text-xs">{cta}</Link>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <section className="ui-card md:col-span-2">
          <h2 className="m-0 mb-3 text-base font-medium">If someone is having a seizure</h2>
          <ul className="m-0 list-none space-y-2 p-0 text-sm">
            {DO.map((t) => <li key={t} className="flex gap-2"><Check size={16} className="text-success-600" />{t}</li>)}
            {DONT.map((t) => <li key={t} className="flex gap-2"><X size={16} className="text-danger-600" />{t}</li>)}
          </ul>
        </section>
        <aside className="ui-card border-danger-100 bg-danger-50">
          <h2 className="m-0 text-base font-medium text-danger-600">Seek emergency medical help when appropriate.</h2>
          <p className="mb-0 mt-2 text-sm text-ink-muted">Call emergency services if a seizure lasts longer than 5 minutes, if another seizure starts right away, or if the person has difficulty breathing.</p>
        </aside>
      </div>
      <section className="ui-card bg-brand-50">
        <h2 className="m-0 text-base font-medium">Need to manage ongoing seizure care?</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="ui-card">
            <h3 className="m-0 text-sm font-semibold">Guest Access</h3>
            <ul className="mb-0 mt-2 space-y-1 pl-4 text-sm text-ink-muted"><li>First aid information</li><li>Awareness resources</li><li>General epilepsy information</li></ul>
          </div>
          <div className="ui-card border-brand-500">
            <h3 className="m-0 text-sm font-semibold">Registered Account</h3>
            <ul className="mb-0 mt-2 grid grid-cols-2 gap-1 pl-4 text-sm text-ink-muted">
              {["Record seizures", "Track medication", "View history", "Generate clinical reports", "Share reports with doctors", "Book appointments", "Video consultations"].map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </div>
        <div className="mt-4"><Link to="/login" className="btn-primary">Log in or get started</Link></div>
      </section>
    </div>
  );
}