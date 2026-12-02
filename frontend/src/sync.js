import db from "./db";
import { createSeizure } from "./api/seizures";

let running = false;

// Sends the saved seizures of this user to the server and returns how many were sent
export async function syncPendingSeizures(userId) {
  if (running || !userId) return 0;
  running = true;
  let sent = 0;

  try {
    const pending = await db.pendingSeizures
      .where("synced")
      .equals(0)
      .filter((record) => record.userId === userId)
      .toArray();

    for (const record of pending) {
      const payload = {
        clientId: record.clientId,
        type: record.type,
        startedAt: record.startedAt,
        durationSeconds: record.durationSeconds,
        triggers: record.triggers,
        notes: record.notes,
      };

      try {
        // The server returns the existing record if this clientId was already saved
        await createSeizure(payload);
        await db.pendingSeizures.delete(record.clientId);
        sent += 1;
      } catch (err) {
        if (err.response?.status === 400) {
          // The server rejected this entry. Keep it but stop retrying.
          await db.pendingSeizures.update(record.clientId, { synced: 2 });
          continue;
        }
        // No connection, expired login or server error: try again later
        break;
      }
    }
  } finally {
    running = false;
  }

  return sent;
}