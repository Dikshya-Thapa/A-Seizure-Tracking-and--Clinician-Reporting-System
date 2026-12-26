import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { Bell, Menu, X, Asterisk, LogOut } from "lucide-react";
import Logo from "../components/Logo";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useAuth } from "../context/AuthContext";
import { usePatientData } from "../hooks/usePatientData";
import { navForRole } from "./navConfig";
import { homeFor } from "../utils/roleHome";

function Sidebar({ role, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-white p-4">
      <div className="mb-6 px-2"><Logo to={homeFor(role)} /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main">
        {navForRole(role).map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm no-underline ${isActive ? "bg-brand-100 font-medium text-brand-700" : "text-ink-muted hover:bg-brand-50"}`}>
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>

      {(role === "patient" || role === "caregiver") && (
        <Link to="/app/emergency" className="mt-3 flex items-center gap-3 rounded-lg bg-danger-50 px-3 py-2.5 text-sm font-medium text-danger-600 no-underline hover:bg-danger-100">
          <Asterisk size={16} /> Emergency
        </Link>
      )}
    </div>
  );
}

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const user = useCurrentUser();
  const { logout } = useAuth();
  const { patients, patient, selectPatient } = usePatientData();

  return (
    <div className="ui flex min-h-screen bg-surface">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 border-0 border-r border-solid border-line lg:block">
        <Sidebar role={user.role} />
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64"><Sidebar role={user.role} onNavigate={() => setOpen(false)} /></aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 px-5 py-3">
          <button className="btn-secondary px-2.5 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex flex-1 items-center">
            {patients.length > 1 && (
              <div className="flex items-center gap-2">
                <label htmlFor="who" className="m-0 text-xs font-medium text-ink-muted">Viewing</label>
                <select id="who" className="input w-auto py-1.5 text-sm" value={patient?._id || ""} onChange={(e) => selectPatient(e.target.value)}>
                  {patients.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-secondary px-2.5" aria-label="Notifications"><Bell size={16} /></button>
            <div className="flex items-center gap-2 rounded-lg border border-solid border-line bg-white px-2.5 py-1.5">
              {user.avatar ? <img src={user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
                : <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">{user.name[0]}</span>}
              <span className="text-xs font-medium">{user.name}</span>
            </div>
            <button className="btn-secondary px-2.5" onClick={logout} aria-label="Log out"><LogOut size={16} /></button>
          </div>
        </header>
        <main className="flex-1 px-5 pb-10 lg:px-8"><Outlet /></main>
      </div>
    </div>
  );
}