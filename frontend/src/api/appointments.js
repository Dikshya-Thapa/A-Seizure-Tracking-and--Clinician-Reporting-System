import { readJson, writeJson, newId } from "../utils/localStore";

// Stored on this device for now. Keep these function names when the backend is ready.
const key = (patientId) => `epibridge:appointments:${patientId}`;

export const getAppointments = async (patientId) => readJson(key(patientId), []);

export const createAppointment = async (patientId, { doctor, type, startsAt, reason }) => {
  const list = readJson(key(patientId), []);
  const item = {
    id: newId(), doctor, type, startsAt, reason, status: "booked",
    // A long random room name cannot be guessed, so only people with the link can join
    room: type === "video" ? `EpiBridge-${newId().replace(/-/g, "")}` : null,
  };
  list.push(item);
  writeJson(key(patientId), list);
  return item;
};

export const cancelAppointment = async (patientId, id) =>
  writeJson(key(patientId), readJson(key(patientId), []).map((a) => (a.id === id ? { ...a, status: "cancelled" } : a)));