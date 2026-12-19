import { useAuth } from "../context/AuthContext";

// Adapts your AuthContext user for the new layouts.
// Adjust the field names below if your user object differs.
export function useCurrentUser() {
  const { user } = useAuth();
  const name = user?.name || user?.fullName || user?.email || "User";
  return {
    name,
    role: user?.role || "patient", // "patient" | "caregiver" | "doctor"
    avatar: user?.avatar || null,
    patients: user?.patients || [],
  };
}