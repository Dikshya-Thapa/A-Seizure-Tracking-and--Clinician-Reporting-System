import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import ComingSoon from "./components/ComingSoon";
import AppShell from "./layouts/AppShell";
import PublicLayout from "./layouts/PublicLayout";
import { PatientProvider } from "./context/PatientContext";
import ForgotPassword from "./pages/ForgotPassword";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Seizures from "./pages/Seizures";
import Patients from "./pages/Patients";

import Home from "./pages/Home";
import RecordSeizure from "./pages/RecordSeizure";
import SeizureHistory from "./pages/SeizureHistory";
import EmergencyMode from "./pages/EmergencyMode";
import CareCircle from "./pages/CareCircle";
import Insights from "./pages/Insights";
import Reports from "./pages/Reports";
import Appointments from "./pages/Appointments";
import Messages from "./pages/Messages";
import Awareness from "./pages/Awareness";
import Profile from "./pages/Profile";
import Medication from "./pages/Medication";

import Landing from "./pages/public/Landing";
import EpilepsySupport from "./pages/public/EpilepsySupport";
import FirstAid from "./pages/public/FirstAid";
import About from "./pages/public/About";
import Features from "./pages/public/Features";
import ForDoctors from "./pages/public/ForDoctors";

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
      <Route path="/app/emergency" element={<ProtectedRoute><EmergencyMode /></ProtectedRoute>} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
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
      </Route>

      {/* Doctor portal (pages are built in a later step) */}
      <Route path="/doctor" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route index element={<ComingSoon title="Doctor Dashboard" />} />
        <Route path="patients" element={<ComingSoon title="Patients" />} />
        <Route path="reports" element={<ComingSoon title="Reports" />} />
        <Route path="appointments" element={<ComingSoon title="Appointments" />} />
        <Route path="availability" element={<ComingSoon title="Availability" />} />
        <Route path="messages" element={<ComingSoon title="Messages" />} />
        <Route path="profile" element={<ComingSoon title="Profile" />} />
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