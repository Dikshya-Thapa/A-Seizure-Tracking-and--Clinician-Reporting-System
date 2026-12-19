import { Link } from "react-router-dom";
import { Ban, Siren } from "lucide-react";
import PageHeader from "../components/PageHeader";

const TOPICS = [
  {
    title: "What is epilepsy?",
    body: ["Epilepsy is a condition of the brain in which nerve cells sometimes send abnormal bursts of electrical activity. This causes seizures.", "A doctor usually diagnoses epilepsy after more than one seizure that was not caused by something immediate, such as a head injury or a very high fever. Many people control their seizures well with the right treatment."],
  },
  {
    title: "Types of seizures",
    list: [
      ["Focal", "Starts in one area of the brain. The person may stay aware or may seem confused or distant."],
      ["Generalised tonic-clonic", "Affects the whole brain. The body stiffens, then jerks, and awareness is lost."],
      ["Absence", "A short blank stare, often a few seconds, more common in children."],
      ["Myoclonic", "Sudden, brief muscle jerks."],
      ["Atonic", "A sudden loss of muscle tone that can cause a fall."],
    ],
  },
  {
    title: "Common triggers",
    body: ["Triggers differ from person to person, and many people have none that they can find. Commonly reported ones are:"],
    bullets: ["Missed or late medication", "Poor sleep or tiredness", "Stress", "Illness or fever", "Alcohol", "Flashing lights (only in people with photosensitive epilepsy)", "Hormonal changes"],
    after: "Recording a trigger in EpiBridge does not mean it caused a seizure. Over time, the Patterns & Insights page shows what was noted most often, which you can discuss with your doctor.",
  },
  {
    title: "Living safely every day",
    bullets: ["Take medication at the same times each day and do not stop it without your doctor's advice.", "Keep a regular sleep routine.", "Shower instead of taking a bath, or have someone nearby, and avoid swimming alone.", "Keep a seizure diary and bring it to appointments.", "Tell family, friends and colleagues what to do if a seizure happens.", "Ask your doctor about driving, cycling and heights, because safety advice depends on your type of seizure and how well it is controlled."],
  },
  {
    title: "For caregivers and family",
    bullets: ["Learn the first aid steps so you can act calmly.", "Note the time a seizure starts, so you can record how long it lasted.", "Stay with the person until they are fully alert.", "Record what happened afterwards, including how they recovered.", "Look after yourself too. Caring can be tiring, and sharing the role with others in the Care Circle can help."],
  },
  {
    title: "Myths and facts",
    list: [
      ["Myth: a person can swallow their tongue.", "Fact: this is not possible. Never put anything in their mouth."],
      ["Myth: you should hold the person down.", "Fact: do not restrain them. Move hard objects away and protect the head."],
      ["Myth: epilepsy is contagious.", "Fact: it cannot be passed on by contact."],
      ["Myth: people with epilepsy cannot study or work.", "Fact: most people can, and with support they do well."],
    ],
  },
];

export default function Awareness() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Awareness" subtitle="Plain-language information about epilepsy for patients, families and caregivers." />

      <section className="grid gap-3 sm:grid-cols-2">
        <Link to="/first-aid" className="ui-card flex items-start gap-3 no-underline">
          <Siren size={18} className="mt-0.5 shrink-0 text-danger-600" />
          <span><span className="block text-sm font-semibold text-ink">Seizure first aid</span><span className="text-xs text-ink-muted">What to do during a seizure and when to call for help.</span></span>
        </Link>
        <Link to="/app/emergency" className="ui-card flex items-start gap-3 no-underline">
          <Ban size={18} className="mt-0.5 shrink-0 text-danger-600" />
          <span><span className="block text-sm font-semibold text-ink">Emergency mode</span><span className="text-xs text-ink-muted">A calm step-by-step screen to use during a seizure.</span></span>
        </Link>
      </section>

      {TOPICS.map((t, i) => (
        <details key={t.title} className="ui-card group" open={i === 0}>
          <summary className="cursor-pointer text-base font-medium">{t.title}</summary>
          <div className="mt-3 space-y-3 text-sm">
            {t.body?.map((p) => <p key={p} className="m-0">{p}</p>)}
            {t.bullets && <ul className="m-0 list-disc space-y-1 pl-5">{t.bullets.map((b) => <li key={b} className="list-item list-disc">{b}</li>)}</ul>}
            {t.list && (
              <dl className="m-0 space-y-2">
                {t.list.map(([k, v]) => (<div key={k}><dt className="font-medium">{k}</dt><dd className="m-0 text-ink-muted">{v}</dd></div>))}
              </dl>
            )}
            {t.after && <p className="m-0 text-ink-muted">{t.after}</p>}
          </div>
        </details>
      ))}

      <p className="text-xs text-ink-muted">This information is educational and does not replace advice from your doctor. In an emergency, call your local emergency number.</p>
    </div>
  );
}