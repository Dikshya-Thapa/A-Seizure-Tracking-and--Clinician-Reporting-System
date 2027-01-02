import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import AppShell from "./layouts/AppShell";
import PublicLayout from "./layouts/PublicLayout";
import { PatientProvider } from "./context/PatientContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Seizures from "./pages/Seizures";
import Patients from "./pages/Patients";

import Home from "./pages/Home";
import RecordSeizure from "./pages/RecordSeizure";
import SeizureHistory from "./pages/SeizureHistory";
import EmergencyMode from "./pages/EmergencyMode";
import CareCircle from "./pages/CareCircle";
import Medication from "./pages/Medication";
import Insights from "./pages/Insights";
import Reports from "./pages/Reports";
import Appointments from "./pages/Appointments";
import Messages from "./pages/Messages";
import Awareness from "./pages/Awareness";
import Profile from "./pages/Profile";
import ApplyDoctor from "./pages/ApplyDoctor";

import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import DoctorPatientDetail from "./pages/doctor/DoctorPatientDetail";
import DoctorReports from "./pages/doctor/DoctorReports";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import DoctorAvailability from "./pages/doctor/DoctorAvailability";
import DoctorMessages from "./pages/doctor/DoctorMessages";
import DoctorProfile from "./pages/doctor/DoctorProfile";

import AdminDashboard from "./pages/admin/AdminDashboard";
import DoctorVerification from "./pages/admin/DoctorVerification";
import AdminUsers from "./pages/admin/AdminUsers";

import Landing from "./pages/public/Landing";
import EpilepsySupport from "./pages/public/EpilepsySupport";
import FirstAid from "./pages/public/FirstAid";
import About from "./pages/public/About";
import Features from "./pages/public/Features";
import ForDoctors from "./pages/public/ForDoctors";

const CARERS = ["patient", "caregiver"];

export default function App() {
  return (
    <Routes>
      {/* Public pages (no login needed) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/support" element={<EpilepsySupport />} />
        <Route path="/first-aid" element={<FirstAid />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/for-doctors" element={<ForDoctors />} />
      </Route>

      {/* Login and register use their own full-screen layout */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Patient / caregiver app. PatientProvider loads the profiles and seizures. */}
      <Route path="/app/emergency" element={<ProtectedRoute roles={CARERS}><EmergencyMode /></ProtectedRoute>} />
      <Route
        path="/app"
        element={
          <ProtectedRoute roles={CARERS}>
            <PatientProvider>
              <AppShell />
            </PatientProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="record" element={<RecordSeizure />} />
        <Route path="history" element={<SeizureHistory />} />
        <Route path="care" element={<CareCircle />} />
        <Route path="medication" element={<Medication />} />
        <Route path="insights" element={<Insights />} />
        <Route path="reports" element={<Reports />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="messages" element={<Messages />} />
        <Route path="awareness" element={<Awareness />} />
        <Route path="profile" element={<Profile />} />
        <Route path="apply-doctor" element={<ApplyDoctor />} />
      </Route>

      {/* Doctor portal */}
      <Route path="/doctor" element={<ProtectedRoute roles={["doctor"]}><AppShell /></ProtectedRoute>}>
        <Route index element={<DoctorDashboard />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="patients/:id" element={<DoctorPatientDetail />} />
        <Route path="reports" element={<DoctorReports />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="availability" element={<DoctorAvailability />} />
        <Route path="messages" element={<DoctorMessages />} />
        <Route path="profile" element={<DoctorProfile />} />
      </Route>

      {/* Admin portal */}
      <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AppShell /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="doctors" element={<DoctorVerification />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Your existing pages, kept as they were */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/seizures" element={<Seizures />} />
        <Route path="/patients" element={<Patients />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}