import { readJson, writeJson, newId } from "../utils/localStore";
import { KEYS } from "./demoSeed";

// Stored on this device for now. Keep these function names when the backend is ready.
const addAudit = (text) =>
  writeJson(KEYS.audit, [{ id: newId(), at: new Date().toISOString(), text }, ...readJson(KEYS.audit, [])].slice(0, 100));

export const getApplications = async () => readJson(KEYS.applications, []);

// decision: "approved" | "rejected" (a reason is required for a rejection)
export const reviewApplication = async (id, decision, reason = "") => {
  const list = readJson(KEYS.applications, []);
  const app = list.find((a) => a.id === id);
  if (!app || app.status !== "pending") return;
  writeJson(KEYS.applications, list.map((a) => (a.id === id
    ? { ...a, status: decision, reason: decision === "rejected" ? reason : "", reviewedAt: new Date().toISOString(), reviewedBy: "Admin" } : a)));
  addAudit(decision === "approved"
    ? `Admin approved ${app.name} (${app.registrationNo}).`
    : `Admin rejected ${app.name}: ${reason}`);
};

export const getUsers = async () => readJson(KEYS.users, []);
export const setUserStatus = async (id, status) => {
  const list = readJson(KEYS.users, []);
  const u = list.find((x) => x.id === id);
  if (!u || u.role === "admin") return;
  writeJson(KEYS.users, list.map((x) => (x.id === id ? { ...x, status } : x)));
  addAudit(`Admin ${status === "suspended" ? "suspended" : "reactivated"} ${u.name}.`);
};

export const getAudit = async () => readJson(KEYS.audit, []);