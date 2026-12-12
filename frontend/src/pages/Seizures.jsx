import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { db } from "../db";
import { syncPendingSeizures } from "../sync";
import { getPatients } from "../api/patients";
import { getSeizures } from "../api/seizures";
import { useAuth } from "../context/AuthContext";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import Message from "../components/Message";

const SEIZURE_TYPES = [
  { value: "unknown", label: "Unknown" },
  { value: "focal", label: "Focal" },
  { value: "generalized_tonic_clonic", label: "Generalized tonic-clonic" },
  { value: "absence", label: "Absence" },
  { value: "myoclonic", label: "Myoclonic" },
  { value: "atonic", label: "Atonic" },
];

const typeLabel = (value) =>
  SEIZURE_TYPES.find((t) => t.value === value)?.label || "Unknown";

// Value for a datetime-local input in the user's own time zone
const toLocalInput = (date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

// Example: 12 Dec 2026, 6:33 PM
const formatDateTime = (value) => {
  const d = new Date(value);
  const day = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${day}, ${time}`;
};

const durationText = (total = 0) =>
  `${Math.floor(total / 60)}m ${total % 60}s`;

function SeizureItem({ seizure, waiting }) {
  return (
    <li className="seizure-card">
      <div className="row-between">
        <strong>{formatDateTime(seizure.startedAt)}</strong>
        {waiting && <span className="badge warning">Waiting to sync</span>}
      </div>
      <div>
        {typeLabel(seizure.type)} · {durationText(seizure.durationSeconds)}
      </div>
      {seizure.triggers?.length > 0 && (
        <div className="muted">Triggers: {seizure.triggers.join(", ")}</div>
      )}
      {seizure.notes && <div className="muted">{seizure.notes}</div>}
    </li>
  );
}

export default function Seizures() {
  const { user } = useAuth();
  const userId = user._id || user.id;
  const isOnline = useOnlineStatus();

  const patientsKey = `patients:${userId}`;
  const selectedKey = `selectedPatient:${userId}`;

  const [patients, setPatients] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [loadingPatients, setLoadingPatients] = useState(true);

  const [serverSeizures, setServerSeizures] = useState([]);
  const [pending, setPending] = useState([]);
  const [rejected, setRejected] = useState([]);

  const [type, setType] = useState("unknown");
  const [startedAt, setStartedAt] = useState(toLocalInput(new Date()));
  const [minutes, setMinutes] = useState("0");
  const [seconds, setSeconds] = useState("0");
  const [triggers, setTriggers] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState(null);

  const show = (kind, text) => setMessage({ type: kind, text });

  // Load the patients this user can access. Use the saved copy when offline.
  useEffect(() => {
    const load = async () => {
      let list = [];
      try {
        const data = await getPatients();
        list = data.patients;
        localStorage.setItem(patientsKey, JSON.stringify(list));
      } catch {
        try {
          list = JSON.parse(localStorage.getItem(patientsKey)) || [];
        } catch {
          list = [];
        }
      }
      setPatients(list);

      const saved = localStorage.getItem(selectedKey);
      const chosen = list.find((p) => p._id === saved) || list[0];
      setPatientId(chosen ? chosen._id : "");
      setLoadingPatients(false);
    };
    load();
  }, []);

  // Reload the queued seizures and the saved seizures of the selected patient
  const refresh = useCallback(async () => {
    const local = await db.pendingSeizures
      .where("userId")
      .equals(userId)
      .toArray();
    local.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    setPending(
      local.filter((r) => r.synced === 0 && r.patientId === patientId)
    );
    setRejected(local.filter((r) => r.synced === 2));

    if (!patientId) {
      setServerSeizures([]);
      return;
    }
    try {
      const { seizures } = await getSeizures(patientId);
      setServerSeizures(seizures);
    } catch {
      // Offline: keep what is already on the screen
    }
  }, [patientId, userId]);

  // Send the queue when the app opens, the patient changes or the connection returns
  useEffect(() => {
    const run = async () => {
      if (isOnline) await syncPendingSeizures(userId);
      await refresh();
    };
    run();
  }, [isOnline, refresh, userId]);

  const handlePatientChange = (e) => {
    setPatientId(e.target.value);
    setServerSeizures([]);
    localStorage.setItem(selectedKey, e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!patientId) {
      show("error", "Choose a patient first");
      return;
    }

    const started = new Date(startedAt);
    if (Number.isNaN(started.getTime())) {
      show("error", "Enter a valid start time");
      return;
    }
    if (started > new Date()) {
      show("error", "Start time cannot be in the future");
      return;
    }

    const clientId = crypto.randomUUID();

    // Save on the device first, then send when online
    await db.pendingSeizures.add({
      clientId,
      userId,
      patientId,
      type,
      startedAt: started.toISOString(),
      durationSeconds: Number(minutes || 0) * 60 + Number(seconds || 0),
      triggers: triggers
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: notes.trim(),
      synced: 0,
    });

    setType("unknown");
    setStartedAt(toLocalInput(new Date()));
    setMinutes("0");
    setSeconds("0");
    setTriggers("");
    setNotes("");

    if (isOnline) await syncPendingSeizures(userId);

    const left = await db.pendingSeizures.get(clientId);
    if (!left) {
      show("success", "Seizure saved");
    } else if (left.synced === 2) {
      show("error", "The server rejected this seizure");
    } else {
      show(
        "info",
        "Saved on this device. It will be sent when you are online."
      );
    }

    await refresh();
  };

  const clearRejected = async () => {
    await db.pendingSeizures
      .where("userId")
      .equals(userId)
      .filter((r) => r.synced === 2)
      .delete();
    await refresh();
  };

  const backLink = (
    <Link to="/dashboard" className="back-link">
      <ArrowLeft size={16} aria-hidden="true" />
      Back
    </Link>
  );

  if (loadingPatients) {
    return <p className="muted">Loading...</p>;
  }

  if (patients.length === 0) {
    return (
      <div>
        {backLink}
        <h1>Log a seizure</h1>
        <div className="card">
          <p>You need a patient before you can log a seizure.</p>
          <Link to="/patients">Add a patient</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {backLink}
      <h1>Log a seizure</h1>

      <div className="field">
        <label htmlFor="patient">Patient</label>
        <select id="patient" value={patientId} onChange={handlePatientChange}>
          {patients.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {SEIZURE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Started at
          <input
            type="datetime-local"
            value={startedAt}
            max={toLocalInput(new Date())}
            onChange={(e) => setStartedAt(e.target.value)}
            required
          />
        </label>

        <div className="row">
          <label>
            Minutes
            <input
              type="number"
              min="0"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <label>
            Seconds
            <input
              type="number"
              min="0"
              max="59"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
            />
          </label>
        </div>

        <label>
          Possible triggers (separate with commas)
          <input
            value={triggers}
            onChange={(e) => setTriggers(e.target.value)}
          />
        </label>

        <label>
          Notes
          <textarea
            value={notes}
            maxLength={1000}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <button type="submit">Save seizure</button>

        {message && <Message type={message.type}>{message.text}</Message>}
      </form>

      <h2>Your seizures</h2>

      {rejected.length > 0 && (
        <div className="alert-danger" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          <span>
            {rejected.length} seizure(s) saved on this device could not be sent
          </span>
          <button type="button" className="link-button" onClick={clearRejected}>
            Remove them
          </button>
        </div>
      )}

      {pending.length === 0 && serverSeizures.length === 0 ? (
        <div className="card empty">
          No seizures logged for this patient yet.
        </div>
      ) : (
        <ul>
          {pending.map((s) => (
            <SeizureItem key={s.clientId} seizure={s} waiting />
          ))}
          {serverSeizures.map((s) => (
            <SeizureItem key={s._id} seizure={s} />
          ))}
        </ul>
      )}
    </div>
  );
}