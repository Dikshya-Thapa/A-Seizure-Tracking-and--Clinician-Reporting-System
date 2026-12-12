import { useState } from "react";
import { updateProfile } from "../api/users";
import { useAuth } from "../context/AuthContext";
import Message from "./Message";

export default function ProfileForm() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name || "");
  const [role, setRole] = useState(user.role);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const data = await updateProfile({ name: name.trim(), role });
      // The server returns a new token because the role may have changed
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setMessage({ type: "success", text: "Profile updated" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Could not update the profile",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Profile</h2>

      <label>
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
        />
      </label>

      <label>
        I am a
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="patient">Patient</option>
          <option value="caregiver">Caregiver</option>
        </select>
      </label>

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save"}
      </button>

      {message && <Message type={message.type}>{message.text}</Message>}
    </form>
  );
}