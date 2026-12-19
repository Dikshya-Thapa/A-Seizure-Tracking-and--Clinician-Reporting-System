import { Link } from "react-router-dom";
import { Ban, Siren } from "lucide-react";

const DURING = ["Stay with the person.", "Remove dangerous nearby objects.", "Place something soft under the head if available.", "Turn the person onto their side when possible.", "Time the seizure.", "Stay with them until they recover."];
const DONT = ["Do not restrain the person.", "Do not put anything into their mouth.", "Do not give food or drink until they are fully alert."];
const EMERGENCY = ["The seizure lasts longer than 5 minutes.", "A second seizure starts immediately after the first.", "The person has difficulty breathing or does not wake up after the seizure stops.", "The seizure happens in water or the person is injured."];

export default function FirstAid() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-10">
      <nav className="text-xs text-ink-muted"><Link to="/" className="text-ink-muted">Home</Link> &gt; Seizure First Aid</nav>
      <div>
        <h1 className="m-0 text-2xl font-semibold">Seizure First Aid</h1>
        <p className="mb-0 mt-1 text-sm text-brand-700">Knowing what to do during a seizure can help keep someone safe.</p>
      </div>
      <section>
        <h2 className="m-0 mb-3 text-base font-medium">During a seizure</h2>
        <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
          {DURING.map((t, i) => (
            <li key={t} className="ui-card p-4">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-100 text-xs text-brand-700">{i + 1}</span>
              <p className="mb-0 mt-2 text-sm">{t}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="ui-card">
        <h2 className="m-0 mb-2 text-base font-medium">Do not</h2>
        <ul className="m-0 list-none space-y-2 p-0 text-sm">{DONT.map((t) => <li key={t} className="flex gap-2"><Ban size={16} className="text-danger-600" />{t}</li>)}</ul>
      </section>
      <section className="rounded-xl border border-solid border-danger-100 bg-danger-50 p-5">
        <h2 className="m-0 mb-2 flex items-center gap-2 text-base font-medium text-danger-600"><Siren size={16} /> When to seek emergency help</h2>
        <ul className="m-0 list-disc space-y-1 pl-5 text-sm">{EMERGENCY.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="mb-0 mt-3 text-xs text-ink-muted">This information is educational and does not replace professional emergency medical advice.</p>
      </section>
    </div>
  );
}