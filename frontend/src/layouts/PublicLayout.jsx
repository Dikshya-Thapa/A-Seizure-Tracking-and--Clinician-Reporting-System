import { Link, NavLink, Outlet } from "react-router-dom";
import Logo from "../components/Logo";
import { APP_NAME } from "../config/app";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/features", label: "Features" },
  { to: "/for-doctors", label: "For Doctors" },
  { to: "/support", label: "Epilepsy Support" },
  { to: "/about", label: "About" },
];

export default function PublicLayout() {
  return (
    <div className="ui flex min-h-screen flex-col bg-surface">
      <header className="border-0 border-b border-solid border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Logo />
          <nav className="hidden gap-5 text-xs md:flex" aria-label="Main">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `no-underline ${isActive ? "font-medium text-brand-700" : "text-ink-muted hover:text-ink"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-3 text-xs font-medium text-ink no-underline">Log In</Link>
            <Link to="/register" className="btn-primary px-3 py-1.5 text-xs">Get Started</Link>
          </div>
        </div>
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="border-0 border-t border-solid border-line bg-white">
        <p className="mx-auto max-w-6xl px-5 py-4 text-center text-xs text-ink-muted">
          &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}