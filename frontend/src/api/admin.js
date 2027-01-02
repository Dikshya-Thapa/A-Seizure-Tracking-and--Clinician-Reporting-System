import client from "./client";
import { readJson, writeJson, newId } from "../utils/localStore";
import { KEYS } from "./demoSeed";

// Users and their audit entries are still demo data on this device.
const addAudit = (text) =>
  writeJson(KEYS.audit, [{ id: newId(), at: new Date().toISOString(), text }, ...readJson(KEYS.audit, [])].slice(0, 100));

// Doctor applications are real: they come from the backend.
export const getApplications = async () => {
  const { data } = await client.get("/doctor-applications");
  return data.applications;
};

// decision: "approved" | "rejected"
// approve: pass the four confirmed checks and an optional note. reject: pass a reason.
export const reviewApplication = async (id, decision, { checks, note, reason } = {}) => {
  const { data } = await client.post(`/doctor-applications/${id}/review`, { decision, checks, note, reason });
  return data.application;
};

// Opens a document in a new tab. The window opens first so the browser does not block it.
export const openDocument = async (id, kind) => {
  const win = window.open("", "_blank");
  try {
    const { data } = await client.get(`/doctor-applications/${id}/documents/${kind}`, { responseType: "blob" });
    const url = URL.createObjectURL(data);
    win.location = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (err) {
    if (win) win.close();
    throw err;
  }
};

export const getUsers = async () => readJson(KEYS.users, []);
export const setUserStatus = async (id, status) => {
  const list = readJson(KEYS.users, []);
  const u = list.find((x) => x.id === id);
  if (!u || u.role === "admin") return;
  writeJson(KEYS.users, list.map((x) => (x.id === id ? { ...x, status } : x)));
  addAudit(`Admin ${status === "suspended" ? "suspended" : "reactivated"} ${u.name}.`);
};

// Real entries from the backend, with the demo user actions mixed in
export const getAudit = async () => {
  const { data } = await client.get("/doctor-applications/audit");
  return [...data.audit, ...readJson(KEYS.audit, [])].sort((a, b) => String(b.at).localeCompare(String(a.at)));
};