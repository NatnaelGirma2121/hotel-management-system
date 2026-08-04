import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { roomsApi } from "../../services/rooms.api.js";

export default function RoomDetails() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    roomsApi
      .getById(id)
      .then(setRoom)
      .catch(() => setError(true));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-ink/50">We couldn't find that room.</p>
        <Link to="/rooms" className="text-brass-dark font-mono text-sm">
          Back to rooms
        </Link>
      </div>
    );
  }

  if (!room) {
    return <div className="mx-auto max-w-3xl px-6 py-24 text-ink/40">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        <Link to={`/hotels/${room.hotel.id}`} className="hover:text-brass">
          {room.hotel.name}
        </Link>{" "}
        · {room.hotel.city}
      </p>
      <h1 className="font-display text-4xl mb-6">
        {room.roomType} · Room {room.roomNumber}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <div className="aspect-video bg-teal/10 mb-6 overflow-hidden">
            {room.images?.[0] ? (
              <img src={room.images[0].url} alt="" className="w-full h-full object-cover" />
            ) : null}
          </div>
          <p className="text-ink/70 leading-relaxed mb-8">{room.description}</p>

          {room.amenities?.length > 0 && (
            <>
              <h2 className="font-display text-xl mb-3">Amenities</h2>
              <ul className="grid grid-cols-2 gap-2 text-sm text-ink/60">
                {room.amenities.map((a) => (
                  <li key={a.amenity.id}>{a.amenity.name}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="tag-card p-6 h-fit sticky top-28">
          <p className="font-mono text-sm text-ink/50 mb-1">From</p>
          <p className="font-display text-3xl mb-4">
            ${room.pricePerNight}{" "}
            <span className="text-sm font-body text-ink/50">/ night</span>
          </p>
          <p className="text-sm text-ink/60 mb-6">Sleeps {room.capacity} guests</p>
          {/* Full date-and-guest booking flow is built in module 7. */}
          <Link
            to={`/book/${room.id}`}
            className="block text-center bg-ink text-parchment py-3 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors"
          >
            Check availability
          </Link>
        </aside>
      </div>
    </div>
  );
}
