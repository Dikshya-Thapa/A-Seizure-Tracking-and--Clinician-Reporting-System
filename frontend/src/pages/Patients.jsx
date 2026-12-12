import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  acceptInvitation,
  createPatient,
  declineInvitation,
  getInvitations,
  getPatients,
  invitePatientAccess,
} from "../api/patients";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

// Example: 10 May 2018
const formatDob = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Patients() {
  const { user } = useAuth();
  const userId = user._id || user.id;
  const cacheKey = `patients:${userId}`;

  const [patients, setPatients] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [forSelf, setForSelf] = useState(false);
  const [saving, setSaving] = useState(false);

  // Messages: one for the add form, one for accepting or declining
  const [message, setMessage] = useState(null);
  const [pageMessage, setPageMessage] = useState(null);

  // Invite form state: which patient is open and the email typed
  const [invitingId, setInvitingId] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteMessage, setInviteMessage] = useState(null);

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
    setMessage(null);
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
      setMessage({ type: "success", text: "Patient added" });
      await loadPatients();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Could not add patient",
      });
    } finally {
      setSaving(false);
    }
  };

  const openInvite = (patientId) => {
    setInvitingId(patientId === invitingId ? null : patientId);
    setInviteEmail("");
    setInviteMessage(null);
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteMessage(null);
    try {
      await invitePatientAccess(invitingId, inviteEmail);
      setInviteMessage({ type: "success", text: "Invitation sent" });
      setInviteEmail("");
    } catch (err) {
      setInviteMessage({
        type: "error",
        text: err.response?.data?.message || "Could not send invitation",
      });
    }
  };

  const respond = async (id, action) => {
    setPageMessage(null);
    try {
      if (action === "accept") {
        await acceptInvitation(id);
        setPageMessage({ type: "success", text: "Invitation accepted" });
      } else {
        await declineInvitation(id);
        setPageMessage({ type: "info", text: "Invitation declined" });
      }
      await loadInvitations();
      await loadPatients();
    } catch (err) {
      setPageMessage({
        type: "error",
        text: err.response?.data?.message || "Could not update invitation",
      });
    }
  };

  return (
    <div>
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        Back
      </Link>
      <h1>Patients</h1>

      {pageMessage && (
        <Message type={pageMessage.type}>{pageMessage.text}</Message>
      )}

      {invitations.length > 0 && (
        <>
          <h2>Invitations</h2>
          <ul>
            {invitations.map((inv) => (
              <li key={inv._id} className="invite-card">
                <span>
                  <strong>{inv.patient?.name}</strong>, invited by{" "}
                  {inv.invitedBy?.name || inv.invitedBy?.email}
                </span>
                <div className="actions">
                  <button
                    type="button"
                    className="primary"
                    onClick={() => respond(inv._id, "accept")}
                  >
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

      <h2>Add a patient</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />
        </label>

        <label>
          Date of birth (optional)
          <input
            type="date"
            max={today}
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
          />
        </label>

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

        {message && <Message type={message.type}>{message.text}</Message>}
      </form>

      <h2>Your patients</h2>
      {patients.length === 0 ? (
        <div className="card empty">No patients yet.</div>
      ) : (
        <ul>
          {patients.map((p) => (
            <li key={p._id} className="person-card">
              <div className="row-between">
                <strong>
                  {p.name}
                  {p.dateOfBirth && `, born ${formatDob(p.dateOfBirth)}`}
                </strong>
                <button type="button" onClick={() => openInvite(p._id)}>
                  {invitingId === p._id ? "Close" : "Invite someone"}
                </button>
              </div>

              {invitingId === p._id && (
                <form onSubmit={handleInvite} className="invite-form">
                  <label>
                    Email of the person to invite
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                    />
                  </label>
                  <button type="submit">Send invitation</button>
                  {inviteMessage && (
                    <Message type={inviteMessage.type}>
                      {inviteMessage.text}
                    </Message>
                  )}
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}