import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getPatients, getInvitations } from "../api/patients";
import { getSeizures } from "../api/seizures";

// Labels for the values stored by the backend
export const SEIZURE_TYPE_LABELS = {
  focal: "Focal",
  generalized_tonic_clonic: "Generalised tonic-clonic",
  absence: "Absence",
  myoclonic: "Myoclonic",
  atonic: "Atonic",
  unknown: "Not sure",
};
export const RECOVERY_LABELS = {
  quick: "Recovered quickly",
  confused: "Confused",
  tired: "Very tired",
  headache: "Headache",
  medical_help: "Needed medical help",
};

const asList = (data, key) => (Array.isArray(data) ? data : data?.[key] || []);

export function normalizeSeizure(s) {
  return {
    id: s._id || s.id,
    date: s.startedAt,
    type: SEIZURE_TYPE_LABELS[s.type] || "Not sure",
    typeKey: s.type,
    durationSeconds: s.durationSeconds ?? null,
    triggers: s.triggers || [],
    notes: s.notes || "",
    recovery: RECOVERY_LABELS[s.recovery] || "",
    recoveryMinutes: s.recoveryMinutes ?? null,
  };
}

export const formatDuration = (sec) => {
  if (sec == null) return "Not recorded";
  const m = Math.floor(sec / 60), s = sec % 60;
  return m ? `${m} min ${s} sec` : `${s} sec`;
};

const EMPTY = {
  loading: false, error: "", patients: [], patient: null, seizures: [], invitations: [],
  selectPatient: () => {}, reload: async () => {},
};
const PatientContext = createContext(EMPTY);

export function PatientProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: "", patients: [], seizures: [], invitations: [] });
  const [selectedId, setSelectedId] = useState(() => {
    try { return localStorage.getItem("patientId") || ""; } catch { return ""; }
  });

  const reload = useCallback(async (preferredId) => {
    try {
      const patients = asList(await getPatients(), "patients");
      let invitations = [];
      try { invitations = asList(await getInvitations(), "invitations"); } catch { /* not critical */ }

      const wanted = preferredId || selectedId;
      const patient = patients.find((p) => p._id === wanted) || patients[0] || null;
      const seizures = patient
        ? asList(await getSeizures(patient._id), "seizures").map(normalizeSeizure)
        : [];
      setState({ loading: false, error: "", patients, seizures, invitations, patientId: patient?._id || "" });
    } catch {
      setState((p) => ({ ...p, loading: false, error: "Could not load your records. Check your connection." }));
    }
  }, [selectedId]);

  useEffect(() => { reload(); }, [reload]);

  const selectPatient = (id) => {
    try { localStorage.setItem("patientId", id); } catch { /* ignore */ }
    setSelectedId(id);
  };

  const value = useMemo(() => ({
    ...state,
    patient: state.patients.find((p) => p._id === state.patientId) || null,
    selectPatient,
    reload,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [state, reload]);

  return <PatientContext.Provider value={value}>{children}</PatientContext.Provider>;
}

export const usePatientContext = () => useContext(PatientContext);