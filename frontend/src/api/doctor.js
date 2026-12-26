import { readJson, writeJson, newId } from "../utils/localStore";
import { KEYS } from "./demoSeed";

// Stored on this device for now. Keep these function names when the backend is ready.
export const getPatients = async () => readJson(KEYS.patients, []);
export const getPatient = async (id) => readJson(KEYS.patients, []).find((p) => p.id === id) || null;

export const getAppointments = async () => readJson(KEYS.appointments, []);
export const updateAppointment = async (id, patch) =>
  writeJson(KEYS.appointments, readJson(KEYS.appointments, []).map((a) => (a.id === id ? { ...a, ...patch } : a)));

export const DAYS = [
  ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"],
];
const DEFAULT_AVAILABILITY = {
  slot: 30,
  days: Object.fromEntries(DAYS.map(([k]) => [k, { on: ["mon", "tue", "wed", "thu", "fri"].includes(k), start: "10:00", end: "16:00" }])),
  timeOff: [],
};
export const getAvailability = async () => readJson(KEYS.availability, DEFAULT_AVAILABILITY);
export const saveAvailability = async (data) => writeJson(KEYS.availability, data);

const DEFAULT_PROFILE = { specialty: "", registrationNo: "", clinic: "", fee: "", bio: "" };
export const getDoctorProfile = async () => readJson(KEYS.profile, DEFAULT_PROFILE);
export const saveDoctorProfile = async (data) => writeJson(KEYS.profile, data);

export const getConversations = async () => readJson(KEYS.messages, []);
export const sendReply = async (conversationId, text) =>
  writeJson(KEYS.messages, readJson(KEYS.messages, []).map((c) =>
    c.id === conversationId ? { ...c, messages: [...c.messages, { id: newId(), from: "me", text, at: new Date().toISOString() }] } : c));
export const startConversation = async (patient, text) => {
  const list = readJson(KEYS.messages, []);
  const convo = { id: newId(), with: patient.name, patientId: patient.id, messages: [{ id: newId(), from: "me", text, at: new Date().toISOString() }] };
  writeJson(KEYS.messages, [convo, ...list]);
  return convo;
};