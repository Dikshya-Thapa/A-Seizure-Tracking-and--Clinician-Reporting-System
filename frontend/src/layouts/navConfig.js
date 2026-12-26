import { Home, PlusSquare, Pill, History, TrendingUp, FileText, Calendar, MessageSquare, BookOpen, User, LayoutDashboard, Users, Clock, HeartHandshake, ShieldCheck } from "lucide-react";

const PATIENT_NAV = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/record", label: "Record Seizure", icon: PlusSquare },
  { to: "/app/medication", label: "Medication", icon: Pill },
  { to: "/app/history", label: "History", icon: History },
  { to: "/app/insights", label: "Patterns & Insights", icon: TrendingUp },
  { to: "/app/reports", label: "Reports", icon: FileText },
  { to: "/app/care", label: "Care Circle", icon: HeartHandshake },
  { to: "/app/appointments", label: "Appointments", icon: Calendar },
  { to: "/app/messages", label: "Messages", icon: MessageSquare },
  { to: "/app/awareness", label: "Awareness", icon: BookOpen },
  { to: "/app/profile", label: "Profile", icon: User },
];
const DOCTOR_NAV = [
  { to: "/doctor", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/doctor/patients", label: "Patients", icon: Users },
  { to: "/doctor/reports", label: "Reports", icon: FileText },
  { to: "/doctor/appointments", label: "Appointments", icon: Calendar },
  { to: "/doctor/availability", label: "Availability", icon: Clock },
  { to: "/doctor/messages", label: "Messages", icon: MessageSquare },
  { to: "/doctor/profile", label: "Profile", icon: User },
];
const ADMIN_NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/doctors", label: "Doctor Verification", icon: ShieldCheck },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/profile", label: "Profile", icon: User },
];
export const navForRole = (role) => (role === "doctor" ? DOCTOR_NAV : role === "admin" ? ADMIN_NAV : PATIENT_NAV);