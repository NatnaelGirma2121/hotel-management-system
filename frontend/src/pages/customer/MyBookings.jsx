import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bookingsApi } from "../../services/bookings.api.js";

const STATUS_STYLES = {
  PENDING: "text-brass-dark",
  CONFIRMED: "text-teal",
  CHECKED_IN: "text-teal",
  CHECKED_OUT: "text-ink/40",
  CANCELLED: "text-ember",
  NO_SHOW: "text-ember",
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsApi
      .listMine({})
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        My account
      </p>
      <h1 className="font-display text-4xl mb-10">My bookings</h1>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="tag-card p-8 text-center">
          <p className="text-ink/60 mb-4">No bookings yet.</p>
          <Link to="/rooms" className="text-brass-dark font-mono text-sm uppercase tracking-widest2">
            Browse rooms →
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-ink/10 border-t border-b border-ink/10">
          {bookings.map((b) => (
            <Link
              key={b.id}
              to={`/dashboard/bookings/${b.id}`}
              className="flex items-center justify-between py-5 hover:bg-ink/[0.02] px-2 -mx-2"
            >
              <div>
                <p className="font-display text-lg">
                  {b.room.hotel.name} · Room {b.room.roomNumber}
                </p>
                <p className="text-sm text-ink/50">
                  {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}
                </p>
              </div>
              <span className={`font-mono text-xs uppercase tracking-widest2 ${STATUS_STYLES[b.status]}`}>
                {b.status.replace("_", " ")}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
