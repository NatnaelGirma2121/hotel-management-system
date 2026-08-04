import { useEffect, useState } from "react";
import { bookingsApi } from "../../services/bookings.api.js";

const NEXT_STATUS = {
  PENDING: ["CONFIRMED"],
  CONFIRMED: ["CHECKED_IN", "NO_SHOW"],
  CHECKED_IN: ["CHECKED_OUT"],
  CHECKED_OUT: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const load = () =>
    bookingsApi
      .listAll({ limit: 50, status: filter || undefined })
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleTransition = async (id, status) => {
    await bookingsApi.updateStatus(id, status);
    load();
  };

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl">Bookings</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-ink/20 bg-transparent text-sm font-mono px-3 py-2"
        >
          <option value="">All statuses</option>
          {Object.keys(NEXT_STATUS).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : (
        <div className="bg-white/50 border border-ink/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink/40 font-mono text-xs uppercase tracking-widest2 border-b border-ink/10">
                <th className="p-4">Guest</th>
                <th className="p-4">Room</th>
                <th className="p-4">Dates</th>
                <th className="p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="p-4">
                    {b.user.firstName} {b.user.lastName}
                  </td>
                  <td className="p-4">
                    {b.room.hotel.name} · {b.room.roomNumber}
                  </td>
                  <td className="p-4 font-mono text-xs">
                    {new Date(b.checkIn).toLocaleDateString()} →{" "}
                    {new Date(b.checkOut).toLocaleDateString()}
                  </td>
                  <td className="p-4 font-mono text-xs">{b.status}</td>
                  <td className="p-4 text-right space-x-3">
                    {NEXT_STATUS[b.status]?.map((next) => (
                      <button
                        key={next}
                        onClick={() => handleTransition(b.id, next)}
                        className="text-teal text-xs font-mono uppercase tracking-widest2 hover:underline"
                      >
                        → {next.replace("_", " ")}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-ink/40">
                    No bookings match this filter.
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
