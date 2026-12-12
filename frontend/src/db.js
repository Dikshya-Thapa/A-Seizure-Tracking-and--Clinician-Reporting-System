import Dexie from "dexie";

export const db = new Dexie("SeizureTrackerDB");

db.version(2).stores({
  pendingSeizures: "clientId, startedAt, synced, userId",
});

// Version 3 adds patientId so every queued seizure belongs to one patient
db.version(3).stores({
  pendingSeizures: "clientId, startedAt, synced, userId, patientId",
});