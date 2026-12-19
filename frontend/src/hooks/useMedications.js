import { useCallback, useEffect, useState } from "react";
import { getMedications, getTodayDoses, getAdherence, logDose, createMedication, stopMedication } from "../api/medications";

export function useMedications(patientId) {
  const [state, setState] = useState({ loading: true, error: "", meds: [], doses: [], adherence: null });

  const load = useCallback(async () => {
    if (!patientId) return setState((p) => ({ ...p, loading: false }));
    try {
      const [m, d, a] = await Promise.all([getMedications(patientId), getTodayDoses(patientId), getAdherence(patientId, 30)]);
      setState({ loading: false, error: "", meds: m.filter((x) => !x.stoppedAt), doses: d, adherence: a.percent });
    } catch {
      setState((p) => ({ ...p, loading: false, error: "Could not load medication." }));
    }
  }, [patientId]);

  useEffect(() => { load(); }, [load]);

  const mark = async (doseId, status) => { await logDose(patientId, doseId, status); await load(); };
  const add = async (data) => { await createMedication({ ...data, patient: patientId }); await load(); };
  const stop = async (id) => { await stopMedication(patientId, id); await load(); };

  return { ...state, mark, add, stop, reload: load };
}