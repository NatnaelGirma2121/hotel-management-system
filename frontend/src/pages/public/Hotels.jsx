import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import RoomTag from "../../components/ui/RoomTag.jsx";
import { hotelsApi } from "../../services/hotels.api.js";

export default function Hotels() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const city = searchParams.get("city") || "";

  useEffect(() => {
    setLoading(true);
    hotelsApi
      .list({ city: city || undefined, page: searchParams.get("page") || 1 })
      .then((res) => {
        setHotels(res.data);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [city, searchParams]);

  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10 py-16">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        All properties
      </p>
      <h1 className="font-display text-4xl mb-8">Hotels</h1>

      <div className="mb-10 max-w-sm">
        <input
          value={city}
          onChange={(e) => setSearchParams(e.target.value ? { city: e.target.value } : {})}
          placeholder="Filter by city…"
          className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
        />
      </div>

      {loading ? (
        <p className="text-ink/50">Loading hotels…</p>
      ) : hotels.length === 0 ? (
        <p className="text-ink/50">No hotels match that search yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {hotels.map((h) => (
            <RoomTag
              key={h.id}
              to={`/hotels/${h.id}`}
              image={h.images?.[0]?.url}
              eyebrow={h.city}
              title={h.name}
              meta={`${h._count?.rooms ?? 0} rooms · ${h._count?.reviews ?? 0} reviews`}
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
