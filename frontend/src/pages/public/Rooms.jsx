import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import RoomTag from "../../components/ui/RoomTag.jsx";
import { roomsApi } from "../../services/rooms.api.js";

export default function Rooms() {
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(searchParams.entries());
    roomsApi
      .list(params)
      .then((res) => {
        setRooms(res.data);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  const checkIn = searchParams.get("checkIn");
  const checkOut = searchParams.get("checkOut");

  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        {checkIn && checkOut ? `${checkIn} → ${checkOut}` : "All rooms"}
      </p>
      <h1 className="font-display text-4xl mb-10">Rooms</h1>

      {loading ? (
        <p className="text-ink/50">Loading rooms…</p>
      ) : rooms.length === 0 ? (
        <p className="text-ink/50">
          Nothing free for those dates — try a different range or another city.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {rooms.map((r) => (
            <RoomTag
              key={r.id}
              to={`/rooms/${r.id}`}
              image={r.images?.[0]?.url}
              eyebrow={r.roomType}
              title={`${r.hotel?.name ?? "Room"} · ${r.roomNumber}`}
              meta={`${r.hotel?.city ?? ""} · Sleeps ${r.capacity}`}
              price={r.pricePerNight}
            />
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <p className="mt-10 text-sm text-ink/40 font-mono">
          Page {meta.page} of {meta.totalPages}
        </p>
      )}
    </div>
  );
}
