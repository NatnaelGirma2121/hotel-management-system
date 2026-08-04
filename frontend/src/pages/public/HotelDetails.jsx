import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import RoomTag from "../../components/ui/RoomTag.jsx";
import { hotelsApi } from "../../services/hotels.api.js";

export default function HotelDetails() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    hotelsApi
      .getById(id)
      .then(setHotel)
      .catch(() => setError(true));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-ink/50">We couldn't find that hotel.</p>
        <Link to="/hotels" className="text-brass-dark font-mono text-sm">
          Back to hotels
        </Link>
      </div>
    );
  }

  if (!hotel) {
    return <div className="mx-auto max-w-3xl px-6 py-24 text-ink/40">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        {hotel.city}, {hotel.country}
      </p>
      <h1 className="font-display text-4xl mb-4">{hotel.name}</h1>
      <p className="text-ink/60 max-w-2xl mb-12 leading-relaxed">{hotel.description}</p>

      {hotel.rooms?.length > 0 && (
        <>
          <h2 className="font-display text-2xl mb-6">Rooms at this hotel</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {hotel.rooms.map((r) => (
              <RoomTag
                key={r.id}
                to={`/rooms/${r.id}`}
                image={r.images?.[0]?.url}
                eyebrow={r.roomType}
                title={`Room ${r.roomNumber}`}
                meta={`Sleeps ${r.capacity}`}
                price={r.pricePerNight}
              />
            ))}
          </div>
        </>
      )}

      {hotel.reviews?.length > 0 && (
        <>
          <h2 className="font-display text-2xl mb-6">Guest reviews</h2>
          <div className="space-y-6 max-w-2xl">
            {hotel.reviews.map((r) => (
              <div key={r.id} className="border-t border-ink/10 pt-4">
                <p className="font-mono text-xs text-brass-dark mb-1">
                  {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                </p>
                <p className="text-ink/70">{r.comment}</p>
                <p className="text-xs text-ink/40 mt-2">
                  {r.user.firstName} {r.user.lastName}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
