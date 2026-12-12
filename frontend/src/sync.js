import { db } from "./db";
import { createSeizure } from "./api/seizures";

// synced: 0 = waiting to be sent, 2 = rejected by the server
let running = false;

export async function syncPendingSeizures(userId) {
  if (running || !userId) return;
  running = true;

  try {
    const pending = await db.pendingSeizures
      .where("userId")
      .equals(userId)
      .filter((r) => r.synced === 0)
      .sortBy("startedAt");

    for (const record of pending) {
      // Records saved before patients existed cannot be sent
      if (!record.patientId) {
        await db.pendingSeizures.update(record.clientId, { synced: 2 });
        continue;
      }

      try {
        await createSeizure({
          patient: record.patientId,
          clientId: record.clientId,
          type: record.type,
          startedAt: record.startedAt,
          durationSeconds: record.durationSeconds,
          triggers: record.triggers,
          notes: record.notes,
        });
        // 201 (new) and 200 (already saved) both mean the server has it
        await db.pendingSeizures.delete(record.clientId);
      } catch (err) {
        const status = err.response?.status;
        if (status === 400 || status === 403) {
          // The server will never accept this record
          await db.pendingSeizures.update(record.clientId, { synced: 2 });
          continue;
        }
        // Offline or server problem: stop and try again later
        break;
      }
    }
  } finally {
    running = false;
  }
}