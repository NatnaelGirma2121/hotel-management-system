import { useEffect, useState } from "react";
import { hotelsApi } from "../../services/hotels.api.js";

export default function AdminHotels() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    hotelsApi
      .list({ limit: 50 })
      .then((res) => setHotels(res.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await hotelsApi.remove(id);
    load();
  };

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <h1 className="font-display text-4xl mb-8">Hotels</h1>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : (
        <div className="bg-white/50 border border-ink/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2 border-b border-ink/10">
                <th className="p-4">Name</th>
                <th className="p-4">City</th>
                <th className="p-4">Rooms</th>
                <th className="p-4">Reviews</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {hotels.map((h) => (
                <tr key={h.id}>
                  <td className="p-4 font-display">{h.name}</td>
                  <td className="p-4">{h.city}</td>
                  <td className="p-4 font-mono">{h._count?.rooms ?? 0}</td>
                  <td className="p-4 font-mono">{h._count?.reviews ?? 0}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(h.id, h.name)}
                      className="text-ember text-xs font-mono uppercase tracking-widest2 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {hotels.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-ink/40">
                    No hotels yet.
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
