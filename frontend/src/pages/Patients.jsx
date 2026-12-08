import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createPatient, getPatients } from "../api/patients";
import { useAuth } from "../context/AuthContext";

export default function Patients() {
  const { user } = useAuth();
  const userId = user._id || user.id;
  const cacheKey = `patients:${userId}`;

  const [patients, setPatients] = useState([]);
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [forSelf, setForSelf] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const loadPatients = async () => {
    try {
      const { patients } = await getPatients();
      setPatients(patients);
      // Keep a copy so the list is still available offline
      localStorage.setItem(cacheKey, JSON.stringify(patients));
    } catch {
      try {
        setPatients(JSON.parse(localStorage.getItem(cacheKey)) || []);
      } catch {
        setPatients([]);
      }
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      await createPatient({
        name,
        dateOfBirth: dateOfBirth || undefined,
        forSelf,
      });
      setName("");
      setDateOfBirth("");
      setForSelf(false);
      setMessage("Patient added");
      await loadPatients();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not add patient");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Link to="/dashboard">Back to dashboard</Link>
      <h1>Patients</h1>

      <form onSubmit={handleSubmit}>
        <h2>Add a patient</h2>

        <label htmlFor="name">Name</label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
        />

        <label htmlFor="dob">Date of birth (optional)</label>
        <input
          id="dob"
          type="date"
          max={today}
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={forSelf}
            onChange={(e) => setForSelf(e.target.checked)}
          />
          This is my own profile
        </label>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Add patient"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <h2>Your patients</h2>
      {patients.length === 0 ? (
        <p>No patients yet.</p>
      ) : (
        <ul>
          {patients.map((p) => (
            <li key={p._id}>
              <strong>{p.name}</strong>
              {p.dateOfBirth &&
                ` | Born ${new Date(p.dateOfBirth).toLocaleDateString()}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}