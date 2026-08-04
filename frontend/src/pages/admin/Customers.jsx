import { useEffect, useState } from "react";
import { customersApi } from "../../services/customers.api.js";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      customersApi
        .list({ limit: 50, search: search || undefined })
        .then((res) => setCustomers(res.data))
        .finally(() => setLoading(false));
    }, 300); // debounce the search-as-you-type call
    return () => clearTimeout(timeout);
  }, [search]);

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <h1 className="font-display text-4xl mb-8">Customers</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        className="w-full max-w-sm border-b border-ink/20 bg-transparent py-2 mb-6 focus:border-brass outline-none"
      />

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : (
        <div className="bg-white/50 border border-ink/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2 border-b border-ink/10">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Bookings</th>
                <th className="p-4">Verified</th>
                <th className="p-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-4">
                    {c.firstName} {c.lastName}
                  </td>
                  <td className="p-4">{c.email}</td>
                  <td className="p-4 font-mono">{c._count?.bookings ?? 0}</td>
                  <td className="p-4 font-mono text-xs">{c.isEmailVerified ? "Yes" : "No"}</td>
                  <td className="p-4 font-mono text-xs">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-ink/40">
                    No matching customers.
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
