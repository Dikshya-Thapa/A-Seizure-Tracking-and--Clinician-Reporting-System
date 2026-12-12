import { Link } from "react-router-dom";
import { ChevronRight, CirclePlus, LogOut, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ProfileForm from "../components/ProfileForm";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const canLogSeizures = ["patient", "caregiver"].includes(user.role);
  const firstName = user.name ? user.name.split(" ")[0] : "";

  return (
    <div>
      <h1>{firstName ? `Hi, ${firstName}` : "Welcome"}</h1>

      <div className="account-card">
        <div className="row-between">
          <strong>{user.name || "Name not set"}</strong>
          <span className="badge role">{user.role}</span>
        </div>
        <span className="muted">{user.email}</span>
      </div>

      {canLogSeizures && (
        <div className="action-list">
          <Link to="/seizures" className="action-link primary">
            <CirclePlus size={20} aria-hidden="true" />
            <span>Log a seizure</span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/patients" className="action-link">
            <Users size={20} aria-hidden="true" />
            <span>Manage patients</span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </div>
      )}

      <ProfileForm />

      <button type="button" className="logout-button" onClick={logout}>
        <LogOut size={18} aria-hidden="true" />
        Log out
      </button>
    </div>
  );
}