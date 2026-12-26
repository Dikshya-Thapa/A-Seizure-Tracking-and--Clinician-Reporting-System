import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import DemoNotice from "../../components/DemoNotice";
import { useLoad } from "../../hooks/useLoad";
import { getApplications, getUsers, getAudit } from "../../api/admin";
import { fmtDateTime } from "../../utils/format";

export default function AdminDashboard() {
  const [d, reload] = useLoad(async () => ({ apps: await getApplications(), users: await getUsers(), audit: await getAudit() }));
  const apps = d?.apps || [], users = d?.users || [], audit = d?.audit || [];
  const pending = apps.filter((a) => a.status === "pending").length;

  const tiles = [
    ["Users", users.length, "/admin/users"],
    ["Doctors", users.filter((u) => u.role === "doctor").length, "/admin/users"],
    ["Pending verifications", pending, "/admin/doctors"],
    ["Suspended accounts", users.filter((u) => u.status === "suspended").length, "/admin/users"],
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Admin dashboard" subtitle="Doctor verification and account management." />
      <DemoNotice onChange={reload} />

      {pending > 0 && (
        <Link to="/admin/doctors" className="ui-card block border-brand-200 bg-brand-50 text-sm text-brand-700 no-underline">
          {pending} doctor {pending === 1 ? "application is" : "applications are"} waiting for review.
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([label, value, to]) => (
          <Link key={label} to={to} className="ui-card p-4 no-underline">
            <p className="m-0 text-xs text-ink-muted">{label}</p>
            <p className="mb-0 mt-1 text-xl font-semibold text-ink">{value}</p>
          </Link>
        ))}
      </div>

      <section className="ui-card">
        <h2 className="m-0 mb-3 text-base font-medium">Recent admin activity</h2>
        {audit.length === 0 ? <p className="m-0 text-sm text-ink-muted">No activity yet.</p> : (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {audit.slice(0, 8).map((a) => (
              <li key={a.id} className="py-2.5 text-sm">{a.text}<span className="block text-xs text-ink-muted">{fmtDateTime(a.at)}</span></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}