import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  acceptInvitation,
  createPatient,
  declineInvitation,
  getInvitations,
  getPatients,
  invitePatientAccess,
} from "../api/patients";
import { useAuth } from "../context/AuthContext";

export default function Patients() {
  const { user } = useAuth();
  const userId = user._id || user.id;
  const cacheKey = `patients:${userId}`;

  const [patients, setPatients] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [forSelf, setForSelf] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // Invite form state: which patient is open and the email typed
  const [invitingId, setInvitingId] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");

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

  const loadInvitations = async () => {
    try {
      const { invitations } = await getInvitations();
      setInvitations(invitations);
    } catch {
      setInvitations([]);
    }
  };

  useEffect(() => {
    loadPatients();
    loadInvitations();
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

  const openInvite = (patientId) => {
    setInvitingId(patientId === invitingId ? null : patientId);
    setInviteEmail("");
    setInviteMessage("");
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteMessage("");
    try {
      await invitePatientAccess(invitingId, inviteEmail);
      setInviteMessage("Invitation sent");
      setInviteEmail("");
    } catch (err) {
      setInviteMessage(err.response?.data?.message || "Could not send invitation");
    }
  };

  const respond = async (id, action) => {
    setMessage("");
    try {
      if (action === "accept") {
        await acceptInvitation(id);
        setMessage("Invitation accepted");
      } else {
        await declineInvitation(id);
        setMessage("Invitation declined");
      }
      await loadInvitations();
      await loadPatients();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not update invitation");
    }
  };

  return (
    <div>
      <Link to="/dashboard">Back to dashboard</Link>
      <h1>Patients</h1>

      {invitations.length > 0 && (
        <>
          <h2>Invitations</h2>
          <ul>
            {invitations.map((inv) => (
              <li key={inv._id}>
                <strong>{inv.patient?.name}</strong>
                {inv.invitedBy &&
                  ` | Invited by ${inv.invitedBy.name || inv.invitedBy.email}`}
                <div className="actions">
                  <button type="button" onClick={() => respond(inv._id, "accept")}>
                    Accept
                  </button>
                  <button type="button" onClick={() => respond(inv._id, "decline")}>
                    Decline
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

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

              <div className="actions">
                <button type="button" onClick={() => openInvite(p._id)}>
                  {invitingId === p._id ? "Close" : "Invite someone"}
                </button>
              </div>

              {invitingId === p._id && (
                <form onSubmit={handleInvite} className="invite-form">
                  <label htmlFor={`invite-${p._id}`}>Email of the person to invite</label>
                  <input
                    id={`invite-${p._id}`}
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                  />
                  <button type="submit">Send invitation</button>
                  {inviteMessage && <p>{inviteMessage}</p>}
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}