import client from "./client";
import { dayKey } from "../utils/localStore";

// Build a local Date from a day key (YYYY-MM-DD) and a time (HH:MM)
const slotDate = (day, time) => {
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
};

// Same shape the pages already use
const toMed = (m) => ({
  id: m._id,
  name: m.name,
  dose: m.dosage,
  times: m.times,
  createdAt: m.createdAt,
  stoppedAt: m.active ? null : m.updatedAt,
});

export const getMedications = async (patientId) => {
  const { data } = await client.get("/medications", { params: { patient: patientId } });
  return data.medications.map(toMed);
};

export const createMedication = async ({ patient, name, dose, times }) => {
  const { data } = await client.post("/medications", {
    patient,
    name,
    dosage: dose,
    times,
    startDate: dayKey(),
  });
  return toMed(data.medication);
};

export const stopMedication = async (patientId, id) => {
  await client.patch(`/medications/${id}/stop`, { date: dayKey() });
};

export const getTodayDoses = async (patientId) => {
  const day = dayKey();
  const { data } = await client.get("/medications/today", { params: { patient: patientId, date: day } });
  return data.doses.map((d) => ({
    id: d.id,
    medicationId: d.medicationId,
    name: d.name,
    dose: d.dosage,
    scheduledAt: slotDate(day, d.time).toISOString(),
    status: d.status,
  }));
};

// status: "taken" | "skipped". The dose id is "<medicationId>_<HH:MM>".
export const logDose = async (patientId, doseId, status) => {
  const [medication, time] = doseId.split("_");
  await client.post("/medications/doses", {
    patient: patientId,
    medication,
    time,
    status,
    date: dayKey(),
  });
};

export const getAdherence = async (patientId, days = 30) => {
  const { data } = await client.get("/medications/adherence", {
    params: { patient: patientId, days, date: dayKey() },
  });
  return { percent: data.percent, due: data.expected, taken: data.taken };
};