import Logo from "../components/Logo";
import { APP_TAGLINE } from "../config/app";

const POINTS = ["Record seizures in under a minute", "Keep working without an internet connection", "Share clear reports with your doctor"];

export default function AuthLayout({ children }) {
  return (
    <div className="ui grid min-h-screen bg-surface lg:grid-cols-2">
      <section className="hidden bg-brand-50 lg:flex lg:items-center lg:justify-center lg:p-12">
        <div className="w-full max-w-lg">
          <Logo />
          <h1 className="mb-0 mt-8 text-3xl font-semibold leading-tight">Better seizure records. Better conversations with your doctor.</h1>
          <ul className="m-0 mt-5 grid list-none gap-2 p-0 text-sm text-ink-muted">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 overflow-hidden rounded-xl border border-solid border-line shadow-card">
            <img src="/hero.jpg" alt="" className="block aspect-[3/2] w-full object-cover" />
          </div>
          <p className="mb-0 mt-4 text-xs text-ink-muted">Your health information is only shared with doctors you authorise.</p>
        </div>
      </section>
      <section className="grid place-items-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-4 flex justify-center lg:hidden"><Logo /></div>
          {children}
          <p className="mb-0 mt-6 text-center text-xs text-ink-muted lg:hidden">{APP_TAGLINE}</p>
        </div>
      </section>
    </div>
  );
}