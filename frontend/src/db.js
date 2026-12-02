import Dexie from "dexie";

// Local storage on the device. A seizure is saved here first, then sent
// to the server when the connection is available.
export const db = new Dexie("SeizureTrackerDB");

db.version(1).stores({
  pendingSeizures: "clientId, startedAt, synced",
});

// synced: 0 = waiting to be sent, 2 = rejected by the server.
// userId keeps one user's offline entries away from another user's account.
db.version(2).stores({
  pendingSeizures: "clientId, startedAt, synced, userId",
});

export default db;