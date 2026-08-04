import { useEffect, useState } from "react";
import { reviewsApi } from "../../services/reviews.api.js";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);

  const load = () =>
    reviewsApi
      .listForModeration({ limit: 50, status: filter || undefined })
      .then((res) => setReviews(res.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleModerate = async (id, status) => {
    await reviewsApi.moderate(id, status);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this review permanently?")) return;
    await reviewsApi.remove(id);
    load();
  };

  return (
    <div className="p-10">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        Manage
      </p>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl">Reviews</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-ink/20 bg-transparent text-sm font-mono px-3 py-2"
        >
          <option value="">All</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <p className="text-ink/40">Loading…</p>
      ) : reviews.length === 0 ? (
        <p className="text-ink/40">Nothing here.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white/50 border border-ink/10 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="font-display text-lg">{r.hotel.name}</p>
                <span className="font-mono text-xs text-brass-dark">{r.status}</span>
              </div>
              <p className="text-xs text-ink/40 mb-2">
                {r.user.firstName} {r.user.lastName} · {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </p>
              <p className="text-sm text-ink/70 mb-4">{r.comment}</p>
              <div className="flex gap-4 text-xs font-mono uppercase tracking-widest2">
                {r.status !== "APPROVED" && (
                  <button
                    onClick={() => handleModerate(r.id, "APPROVED")}
                    className="text-teal hover:underline"
                  >
                    Approve
                  </button>
                )}
                {r.status !== "REJECTED" && (
                  <button
                    onClick={() => handleModerate(r.id, "REJECTED")}
                    className="text-brass-dark hover:underline"
                  >
                    Reject
                  </button>
                )}
                <button onClick={() => handleDelete(r.id)} className="text-ember hover:underline">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
