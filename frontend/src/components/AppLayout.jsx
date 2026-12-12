import { NavLink, Outlet } from "react-router-dom";
import { CirclePlus, House, Users } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

const tabs = [
  { to: "/dashboard", label: "Home", Icon: House },
  { to: "/seizures", label: "Log seizure", Icon: CirclePlus },
  { to: "/patients", label: "Patients", Icon: Users },
];

export default function AppLayout({ showNav = true }) {
  const isOnline = useOnlineStatus();

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-name">Seizure Tracker</span>
          <span className={`status ${isOnline ? "online" : "offline"}`}>
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
      </header>

      {showNav && (
        <nav className="tabbar" aria-label="Main">
          {tabs.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      )}

      <main className={showNav ? "app-main with-tabbar" : "app-main"}>
        <Outlet />
      </main>
    </>
  );
}