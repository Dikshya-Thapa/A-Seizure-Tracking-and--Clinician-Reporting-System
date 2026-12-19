import { useState } from "react";
import { createPatient } from "../api/patients";
import { usePatientData } from "../hooks/usePatientData";

// Creates a patient profile. "forSelf" links the profile to the logged-in account.
export default function CreatePatientForm({ defaultForSelf = true, defaultName = "", onDone }) {
  const { reload, selectPatient } = usePatientData();
  const [name, setName] = useState(defaultForSelf ? defaultName : "");
  const [dob, setDob] = useState("");
  const [forSelf, setForSelf] = useState(defaultForSelf);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { patient } = await createPatient({ name: name.trim(), dateOfBirth: dob || undefined, forSelf });
      selectPatient(patient._id);
      await reload(patient._id);
      onDone?.(patient);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create the profile. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="pname">Full name</label>
          <input id="pname" className="input" required value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className="label" htmlFor="pdob">Date of birth (optional)</label>
          <input id="pdob" type="date" className="input" max={new Date().toISOString().slice(0, 10)} value={dob} onChange={(e) => setDob(e.target.value)} /></div>
      </div>
      <label className="flex flex-row cursor-pointer items-center gap-2 text-sm font-normal">
        <input type="checkbox" className="h-4 w-4 min-h-0 shrink-0 p-0" checked={forSelf} onChange={(e) => setForSelf(e.target.checked)} />
        This profile is for me (not someone I care for)
      </label>
      {error && <p role="alert" className="m-0 text-sm text-danger-600">{error}</p>}
      <button className="btn-primary" disabled={busy || !name.trim()}>{busy ? "Saving..." : "Create profile"}</button>
    </form>
  );
}