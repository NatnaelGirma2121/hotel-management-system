import { useEffect, useState } from "react";
import { employeesApi } from "../../services/employees.api.js";

export default function AdminEmployees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    employeesApi
      .list({ limit: 50 })
      .then((res) => setEmployees(res.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleDeactivate = async (id, name) => {
    if (!confirm(`Deactivate ${name}'s account?`)) return;
    await employeesApi.remove(id);
    load();
  };

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <h1 className="font-display text-4xl mb-8">Employees</h1>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : (
        <div className="bg-white/50 border border-ink/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2 border-b border-ink/10">
                <th className="p-4">Name</th>
                <th className="p-4">Role</th>
                <th className="p-4">Job title</th>
                <th className="p-4">Hotel</th>
                <th className="p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {employees.map((e) => (
                <tr key={e.id}>
                  <td className="p-4">
                    {e.user.firstName} {e.user.lastName}
                  </td>
                  <td className="p-4 font-mono text-xs">{e.user.role}</td>
                  <td className="p-4">{e.jobTitle}</td>
                  <td className="p-4">{e.hotel?.name ?? "—"}</td>
                  <td className="p-4 font-mono text-xs">{e.status}</td>
                  <td className="p-4 text-right">
                    {e.status !== "TERMINATED" && (
                      <button
                        onClick={() => handleDeactivate(e.id, e.user.firstName)}
                        className="text-ember text-xs font-mono uppercase tracking-widest2 hover:underline"
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-ink/40">
                    No employees yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
