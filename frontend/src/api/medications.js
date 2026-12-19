import { readJson, writeJson, newId, dayKey } from "../utils/localStore";

// Stored on this device for now. Keep these function names when the backend
// is ready: only the bodies change to client.get / client.post calls.
const medsKey = (p) => `epibridge:meds:${p}`;
const logKey = (p) => `epibridge:doses:${p}`;

const slotDate = (day, time) => {
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
};

const startOfDay = (iso) => new Date(new Date(iso).setHours(0, 0, 0, 0));

// A medication has doses from the day it was added until the day it was stopped
const isActiveOn = (med, dayStart) =>
  dayStart >= startOfDay(med.createdAt) && (!med.stoppedAt || dayStart < startOfDay(med.stoppedAt));

const dosesForDay = (meds, logs, day) => {
  const dayStart = slotDate(day, "00:00");
  const out = [];
  meds.filter((m) => isActiveOn(m, dayStart)).forEach((m) => {
    m.times.forEach((t) => {
      const id = `${m.id}|${day}|${t}`;
      out.push({
        id, medicationId: m.id, name: m.name, dose: m.dose,
        scheduledAt: slotDate(day, t).toISOString(),
        status: logs[id]?.status || "pending",
      });
    });
  });
  return out.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
};

export const getMedications = async (patientId) => readJson(medsKey(patientId), []);

export const createMedication = async ({ patient, name, dose, times }) => {
  const meds = readJson(medsKey(patient), []);
  meds.push({ id: newId(), name, dose, times, createdAt: new Date().toISOString(), stoppedAt: null });
  writeJson(medsKey(patient), meds);
};

export const stopMedication = async (patientId, id) => {
  const meds = readJson(medsKey(patientId), []).map((m) => (m.id === id ? { ...m, stoppedAt: new Date().toISOString() } : m));
  writeJson(medsKey(patientId), meds);
};

export const getTodayDoses = async (patientId) =>
  dosesForDay(readJson(medsKey(patientId), []), readJson(logKey(patientId), {}), dayKey());

// status: "taken" | "skipped"
export const logDose = async (patientId, doseId, status) => {
  const logs = readJson(logKey(patientId), {});
  logs[doseId] = { status, at: new Date().toISOString() };
  writeJson(logKey(patientId), logs);
};

// Share of scheduled doses (already due, since the medication was added) that were marked taken
export const getAdherence = async (patientId, days = 30) => {
  const meds = readJson(medsKey(patientId), []);
  const logs = readJson(logKey(patientId), {});
  const now = new Date();
  let due = 0, taken = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    dosesForDay(meds, logs, dayKey(d)).forEach((x) => {
      const med = meds.find((m) => m.id === x.medicationId);
      const at = new Date(x.scheduledAt);
      // Doses from before the medication was added only count if the user logged them
      if (at > now || (at < new Date(med.createdAt) && x.status === "pending")) return;
      due += 1;
      if (x.status === "taken") taken += 1;
    });
  }
  return { percent: due ? (taken / due) * 100 : null, due, taken };
};