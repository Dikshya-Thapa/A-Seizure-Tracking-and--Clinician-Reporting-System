import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getUsers, setUserStatus } from "../../api/admin";
import { fmtDate } from "../../utils/format";

const ROLES = [["all", "All roles"], ["patient", "Patients"], ["caregiver", "Caregivers"], ["doctor", "Doctors"], ["admin", "Admins"]];
const ROLE_LABEL = { patient: "Patient", caregiver: "Caregiver", doctor: "Doctor", admin: "Admin" };

export default function AdminUsers() {
  const [users, reload] = useLoad(getUsers);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");

  const list = (users || []).filter((u) =>
    (role === "all" || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));

  async function toggle(u) {
    const suspend = u.status === "active";
    if (!window.confirm(`${suspend ? "Suspend" : "Reactivate"} ${u.name}?`)) return;
    await setUserStatus(u.id, suspend ? "suspended" : "active");
    reload();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Users" subtitle="Search accounts and suspend or reactivate them." />
      <DemoNotice onChange={reload} />
      <div className="ui-card grid gap-3 sm:grid-cols-[1fr_12rem]">
        <div><label className="label" htmlFor="uq">Search</label><input id="uq" className="input" placeholder="Name or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label className="label" htmlFor="urole">Role</label>
          <select id="urole" className="input" value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      </div>

      {users && list.length === 0 && <p className="ui-card text-center text-sm text-ink-muted">No users match.</p>}
      {list.length > 0 && (
        <div className="ui-card overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead><tr className="border-0 border-b border-solid border-line text-xs text-ink-muted">
              {["Name", "Email", "Role", "Joined", "Status", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id} className="border-0 border-b border-solid border-line">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                  <td className="px-4 py-3">{ROLE_LABEL[u.role]}</td>
                  <td className="px-4 py-3 text-ink-muted">{fmtDate(u.joinedAt)}</td>
                  <td className="px-4 py-3"><span className={u.status === "active" ? "badge-success" : "badge-danger"}>{u.status === "active" ? "Active" : "Suspended"}</span></td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== "admin" && <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => toggle(u)}>{u.status === "active" ? "Suspend" : "Reactivate"}</button>}
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-ink-muted">Admin accounts cannot be suspended here.</p>
    </div>
  );
}