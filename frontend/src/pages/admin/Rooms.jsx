import { useEffect, useState } from "react";
import { roomsApi } from "../../services/rooms.api.js";

const STATUSES = ["AVAILABLE", "RESERVED", "OCCUPIED", "CLEANING", "MAINTENANCE"];

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    roomsApi
      .list({ limit: 50 })
      .then((res) => setRooms(res.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    await roomsApi.updateStatus(id, status);
    load();
  };

  const handleDelete = async (id, label) => {
    if (!confirm(`Delete room "${label}"? This cannot be undone.`)) return;
    await roomsApi.remove(id);
    load();
  };

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <h1 className="font-display text-4xl mb-8">Rooms</h1>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : (
        <div className="bg-white/50 border border-ink/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2 border-b border-ink/10">
                <th className="p-4">Hotel</th>
                <th className="p-4">Room</th>
                <th className="p-4">Type</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className="p-4">{r.hotel?.name}</td>
                  <td className="p-4 font-mono">{r.roomNumber}</td>
                  <td className="p-4">{r.roomType}</td>
                  <td className="p-4 font-mono">${r.pricePerNight}</td>
                  <td className="p-4">
                    <select
                      value={r.status}
                      onChange={(e) => handleStatusChange(r.id, e.target.value)}
                      className="border border-ink/20 bg-transparent text-xs font-mono px-2 py-1"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(r.id, r.roomNumber)}
                      className="text-ember text-xs font-mono uppercase tracking-widest2 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {rooms.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-ink/40">
                    No rooms yet.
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
